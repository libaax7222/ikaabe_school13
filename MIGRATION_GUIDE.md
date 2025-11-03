# Migration Guide: Supabase → Neon + NextAuth

## Tallaabooyin (Steps)

### 1. Environment Variables Setup

Samee `.env.local` file project-kaaga:

\`\`\`env
DATABASE_URL="postgresql://neondb_owner:npg_6p3uyTLjGPQZ@ep-late-fire-ad0x44w9-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-this-with-openssl-rand-base64-32"
\`\`\`

**Generate NEXTAUTH_SECRET:**
\`\`\`bash
openssl rand -base64 32
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Run Database Migration

Neon SQL Editor-ka:
1. Tag neon.tech → Your Project → SQL Editor
2. Koobiyee `scripts/neon_001_create_tables.sql`
3. Paste oo Run garee

### 4. Create Super Admin

Waxaad u baahan tahay in aad password-ka hash gareysid:

**Option A - Use Online Tool:**
1. Tag: https://bcrypt-generator.com/
2. Geli password: `CAbdi12..`
3. Rounds: 10
4. Koobiyee hash-ka

**Option B - Use Node.js:**
\`\`\`javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('CAbdi12..', 10);
console.log(hash);
\`\`\`

Kadib, update garee `scripts/neon_002_create_super_admin.sql`:
- Beddel `$2a$10$rKZx...` hash-kaaga cusub
- Run garee SQL-ka Neon SQL Editor

### 5. Test Login

\`\`\`
URL: http://localhost:3000/login
Email: abdirizakh7222@gmail.com
Password: CAbdi12..
\`\`\`

## Isbeddelka Muhiimka ah (Key Changes)

### Authentication
- **Hore:** Supabase Auth
- **Hadda:** NextAuth.js (Credentials provider)

### Database
- **Hore:** Supabase PostgreSQL
- **Hadda:** Neon PostgreSQL

### Password Storage
- **Hore:** Supabase waxay maamulaysay passwords
- **Hadda:** Bcrypt hash in `profiles.password_hash`

### Session Management
- **Hore:** Supabase cookies
- **Hadda:** NextAuth JWT tokens

## Files La Tirtiray (Deleted Files)
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/config.ts`
- `lib/supabase/middleware.ts`

## Files Cusub (New Files)
- `lib/db.ts` - Neon database client
- `auth.config.ts` - NextAuth configuration
- `auth.ts` - NextAuth setup
- `types/next-auth.d.ts` - TypeScript types
- `app/api/auth/[...nextauth]/route.ts` - NextAuth API routes
- `scripts/neon_001_create_tables.sql` - Database schema
- `scripts/neon_002_create_super_admin.sql` - Super admin creation

## Troubleshooting

### Error: "Invalid email or password"
- Hubi in password hash-ku sax yahay
- Hubi in user-ku jiro database-ka
- Check console logs

### Error: "DATABASE_URL is not set"
- Hubi `.env.local` file
- Restart dev server

### Error: "NEXTAUTH_SECRET is required"
- Generate secret: `openssl rand -base64 32`
- Ku dar `.env.local`
