const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

/**
 * Supabase Client Configuration
 * This can be used as an alternative to direct PostgreSQL connections
 * for operations that don't require Sequelize ORM
 */

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Public client (uses anon key - safe for client-side)
const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : null;

// Admin client (uses service role key - server-side only)
const supabaseAdmin = supabaseUrl && supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

if (!supabase) {
  console.warn('⚠️  Supabase client not initialized. Please set SUPABASE_URL and SUPABASE_ANON_KEY in .env');
}

module.exports = {
  supabase,
  supabaseAdmin
};

