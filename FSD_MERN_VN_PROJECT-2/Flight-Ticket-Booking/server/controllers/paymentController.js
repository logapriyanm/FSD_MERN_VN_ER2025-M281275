import Stripe from 'stripe';
import Booking from '../models/bookingModel.js';
import FlightInstance from '../models/fightInstanceModel.js';
import mongoose from 'mongoose';

// Initialize Stripe lazily
let stripe;

// Helper function to get Stripe instance
const getStripe = () => {
  if (!stripe) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    stripe = new Stripe(secretKey);
  }
  return stripe;
};

// Create Stripe Checkout Session
export const createCheckoutSession = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const userId = req.user._id;

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID is required'
      });
    }

    // Verify booking exists and belongs to user
    const booking = await Booking.findById(bookingId)
      .populate('flight')
      .populate('flightInstance')
      .populate('user');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.user._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay for this booking'
      });
    }

    if (booking.bookingStatus === 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already confirmed'
      });
    }

    // Calculate total amount with taxes and fees
    const taxes = 45 * booking.passengers.length;
    const service = 10 * booking.passengers.length;
    const totalAmount = booking.totalPrice + taxes + service;

    const origin = req.headers.origin || process.env.FRONTEND_URL || 'http://localhost:5173';

    // Create line items
    const line_items = [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Flight Ticket: ${booking.flightName} (${booking.flightId})`,
            description: `${booking.origin} → ${booking.destination} - ${booking.passengers.length} passenger(s)`
          },
          unit_amount: Math.round(totalAmount * 100),
        },
        quantity: 1,
      }
    ];

    // Add taxes and fees as separate line items
    if (taxes > 0) {
      line_items.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Taxes & Fees',
            description: `For ${booking.passengers.length} passenger(s)`
          },
          unit_amount: Math.round(taxes * 100),
        },
        quantity: 1,
      });
    }

    if (service > 0) {
      line_items.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Service Charge',
            description: `For ${booking.passengers.length} passenger(s)`
          },
          unit_amount: Math.round(service * 100),
        },
        quantity: 1,
      });
    }

    // Get Stripe instance
    const stripe = getStripe();
    
    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${origin}/verify-payment?success=true&session_id={CHECKOUT_SESSION_ID}&bookingId=${bookingId}`,
      cancel_url: `${origin}/verify-payment?success=false&bookingId=${bookingId}`,
      metadata: {
        bookingId: bookingId.toString(),
        userId: userId.toString()
      },
      customer_email: booking.email,
      client_reference_id: bookingId.toString(),
      expires_at: Math.floor(Date.now() / 1000) + (30 * 60) // 30 minutes from now
    });

    // Update booking with session ID
    booking.stripeSessionId = session.id;
    await booking.save();

    res.json({
      success: true,
      session_url: session.url,
      sessionId: session.id
    });

  } catch (error) {
    console.error('Stripe session creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment session',
      error: error.message
    });
  }
};

// Verify Payment - UPDATED TO HANDLE STRIPE ERRORS BETTER
export const verifyPayment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { bookingId, success, session_id } = req.body;

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID is required'
      });
    }

    // Find booking
    const booking = await Booking.findById(bookingId)
      .populate('flightInstance')
      .populate('user');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.user._id.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (success === "true" && session_id) {
      try {
        // Get Stripe instance
        const stripe = getStripe();
        
        // Verify payment with Stripe
        const session = await stripe.checkout.sessions.retrieve(session_id);
        
        if (session.payment_status === 'paid') {
          // Update flight instance available seats
          if (booking.flightInstance) {
            const flightInstance = await FlightInstance.findById(booking.flightInstance._id);
            if (flightInstance && flightInstance.availableSeats >= booking.passengers.length) {
              flightInstance.availableSeats -= booking.passengers.length;
              await flightInstance.save();
            } else {
              // If seats not available, mark booking as failed
              booking.bookingStatus = 'pending';
              booking.paymentStatus = 'failed';
              booking.paymentFailureReason = 'Not enough seats available';
              await booking.save();
              
              return res.status(400).json({
                success: false,
                message: 'Not enough seats available. Please try a different flight or date.'
              });
            }
          }

          // AUTO-CONFIRM BOOKING WHEN PAYMENT IS SUCCESSFUL
          booking.bookingStatus = 'confirmed';
          booking.paymentStatus = 'paid';
          booking.paymentDate = new Date();
          booking.stripeSessionId = session_id;
          booking.approvedByAdmin = true;
          booking.approvedAt = new Date();
          await booking.save();

          const populatedBooking = await Booking.findById(booking._id)
            .populate('flight')
            .populate('flightInstance');

          return res.json({
            success: true,
            message: 'Payment successful! Your booking is confirmed.',
            booking: populatedBooking
          });
        } else {
          // Payment not completed
          booking.paymentStatus = 'failed';
          await booking.save();

          return res.json({
            success: false,
            message: 'Payment not completed'
          });
        }
      } catch (stripeError) {
        console.error('Stripe verification error:', stripeError);
        
        // Set booking as failed
        booking.paymentStatus = 'failed';
        booking.paymentFailureReason = stripeError.message;
        await booking.save();
        
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed. Please contact support.'
        });
      }
    } else {
      // Payment failed or cancelled
      booking.paymentStatus = 'failed';
      booking.bookingStatus = 'pending';
      await booking.save();

      return res.json({
        success: false,
        message: 'Payment cancelled or failed. You can retry from your bookings.'
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment',
      error: error.message
    });
  }
};

// Retry Payment for Failed Booking
export const retryPayment = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const userId = req.user._id;

    const booking = await Booking.findOne({
      _id: bookingId,
      user: userId,
      bookingStatus: 'pending',
      paymentStatus: { $in: ['pending', 'failed'] }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be retried'
      });
    }

    // Check seat availability
    const flightInstance = await FlightInstance.findById(booking.flightInstance);
    if (!flightInstance || flightInstance.availableSeats < booking.passengers.length) {
      return res.status(400).json({
        success: false,
        message: 'Not enough seats available. Please contact support.'
      });
    }

    // Reuse createCheckoutSession logic
    return createCheckoutSession(req, res);
  } catch (error) {
    console.error('Retry payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retry payment',
      error: error.message
    });
  }
};

// Stripe Webhook Handler - FIXED FOR EXPRESS RAW BODY
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    const stripe = getStripe();
    
    // Note: For Express, you need to use raw body for webhooks
    // Make sure you have app.use(express.raw({type: 'application/json'})) for this route
    const rawBody = req.body.toString ? req.body.toString() : req.body;
    
    event = stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      
      try {
        // Find booking by session ID
        const booking = await Booking.findOne({ stripeSessionId: session.id });
        
        if (booking && session.payment_status === 'paid') {
          // Update flight instance seats
          if (booking.flightInstance) {
            const flightInstance = await FlightInstance.findById(booking.flightInstance);
            if (flightInstance && flightInstance.availableSeats >= booking.passengers.length) {
              flightInstance.availableSeats -= booking.passengers.length;
              await flightInstance.save();
            }
          }
          
          // Update booking status
          booking.bookingStatus = 'confirmed';
          booking.paymentStatus = 'paid';
          booking.paymentDate = new Date();
          booking.approvedByAdmin = true;
          booking.approvedAt = new Date();
          await booking.save();
          
          console.log(`Booking ${booking._id} confirmed via webhook`);
        }
      } catch (error) {
        console.error('Error processing webhook:', error);
      }
      break;
      
    case 'checkout.session.expired':
      const expiredSession = event.data.object;
      
      try {
        const booking = await Booking.findOne({ stripeSessionId: expiredSession.id });
        
        if (booking && booking.paymentStatus !== 'paid') {
          booking.paymentStatus = 'failed';
          booking.paymentFailureReason = 'Payment session expired';
          await booking.save();
          
          console.log(`Booking ${booking._id} payment session expired`);
        }
      } catch (error) {
        console.error('Error processing expired session:', error);
      }
      break;
      
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      
      try {
        const booking = await Booking.findOne({ stripeSessionId: failedPayment.id });
        
        if (booking && booking.paymentStatus !== 'paid') {
          booking.paymentStatus = 'failed';
          booking.paymentFailureReason = failedPayment.last_payment_error?.message || 'Payment failed';
          await booking.save();
          
          console.log(`Booking ${booking._id} payment failed`);
        }
      } catch (error) {
        console.error('Error processing failed payment:', error);
      }
      break;
      
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
};

// NEW: Get payment status
export const getPaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user._id;

    const booking = await Booking.findOne({
      _id: bookingId,
      user: userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    res.json({
      success: true,
      paymentStatus: booking.paymentStatus,
      bookingStatus: booking.bookingStatus,
      stripeSessionId: booking.stripeSessionId,
      paymentDate: booking.paymentDate
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment status'
    });
  }
};