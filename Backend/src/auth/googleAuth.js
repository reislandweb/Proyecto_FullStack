const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getUserRecordByEmail, createUserRecord } = require('../models/user.model.js');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: process.env.CALLBACK_URL
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error('Google no devolvió un email válido'), null);
        }

        let user = await getUserRecordByEmail(email);

        if (!user) {
          const baseUsername = (profile.displayName || email.split('@')[0])
            .trim()
            .replace(/\s+/g, '_')
            .slice(0, 40);
          const randomPassword = crypto.randomBytes(24).toString('hex');

          user = await createUserRecord(baseUsername, randomPassword, email, 'user');
        }

        const token = jwt.sign(
          { id: user.users_id, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        return done(null, { user, token });
      } catch (error) {
        console.error('Error en GoogleStrategy:', error);
        return done(error, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

module.exports = passport;