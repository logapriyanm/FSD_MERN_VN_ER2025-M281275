import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import UserModel from "../models/userModel.js";

export default function setupPassport(app) {
  // Google Strategy Only
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log("Google profile received:", profile.id);
          
          const email = profile.emails?.[0]?.value;
          const name = profile.displayName || 
            (profile.name ? `${profile.name.givenName} ${profile.name.familyName}` : "Google User");
          
          if (!email) {
            console.error("No email in Google profile");
            return done(new Error("No email found in Google profile"));
          }

          console.log("Looking for user with email:", email);
          
          let user = await UserModel.findOne({ 
            $or: [
              { email: email },
              { googleId: profile.id }
            ]
          });
          
          if (!user) {
            console.log("Creating new user for Google OAuth");
            user = await UserModel.create({ 
              name, 
              email, 
              googleId: profile.id 
            });
          } else {
            console.log("Existing user found, updating Google ID if needed");
            // Update Google ID if not set
            if (!user.googleId) {
              user.googleId = profile.id;
              await user.save();
            }
          }
          
          console.log("OAuth successful for user:", user.email);
          return done(null, user);
        } catch (err) {
          console.error("Google OAuth error:", err);
          return done(err, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user._id);
  });
  
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await UserModel.findById(id);
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });

  app.use(passport.initialize());
}