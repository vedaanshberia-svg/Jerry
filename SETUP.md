# Jerry on localhost

## 1. One Supabase project

Create a new Supabase project. In SQL Editor run supabase/migrations/001_profiles.sql once. The trigger creates a minimal profile for each Auth user. The user can read their own profile. Supabase Auth stores email addresses. Use only the project URL and publishable key beginning with sb_publishable_ on your server. Keep database passwords, secret keys and service role keys out of Jerry.

## 2. Google sign-in

In Google Cloud create a Web application OAuth client. Set up the consent screen for email, profile and openid. While testing, add authorised test accounts. Use the exact callback displayed in Supabase under Authentication → Providers → Google. It normally looks like `https://<project-ref>.supabase.co/auth/v1/callback`. Put the client ID and secret into that provider and enable it. Disable email, phone, anonymous sign-in and other providers. Leave new Google registrations enabled if you want new users.

In Supabase Authentication → URL Configuration set the site URL to your Jerry origin. For local work use `http://127.0.0.1:8765` and allow `http://127.0.0.1:8765/auth/finish`. For hosting use your exact HTTPS origin and add its /auth/finish address. Use separate test and production projects. Avoid wildcard redirect URLs.

## 3. Start Jerry

On Windows, double-click **Start Jerry.cmd** in the extracted folder. On first launch it copies local-settings.example.toml to .streamlit/secrets.toml without overwriting any existing file. Edit the copy in Notepad. Remove the # from the two Supabase settings, replace the examples with your project URL and publishable key, save and restart Jerry. Never upload this file. Environment variables also work.

Open http://127.0.0.1:8765 and choose Download Jerry. Open Open-Jerry.html in Downloads. It points to /start on this computer. That page always prompts for Google sign-in. After successful authentication the browser opens /Jerry.html. The optional desktop bubble ZIP is available after sign-in under More.

## 4. Optional integrations

To use Gmail or Calendar, configure a separate Google web client for Jerry with the exact redirect URL formed by adding /callback to JERRY_ORIGIN. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET privately on the server. Enable the corresponding APIs. Sign-in alone grants no mailbox access. OPENAI_API_KEY is optional. JERRY_OWNER_EMAIL restricts Jerry sessions but does not block registration in Supabase itself.

Supabase user IDs replace the legacy Google IDs. Old device registrations and locally saved preferences do not automatically migrate. Three registrations per account are enforced in a shared SQLite database on a single server. A browser profile counts as a device. Jerry sessions expire within an hour. For testing, use separate accounts to confirm profile isolation before admitting users. Do not log callback query strings.

## Documentation

- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://supabase.com/docs/guides/auth/sessions/pkce-flow
- https://supabase.com/docs/guides/auth/managing-user-data
