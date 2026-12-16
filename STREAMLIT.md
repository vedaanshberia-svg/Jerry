# Run Jerry on Streamlit Community Cloud

1. Sign in at https://share.streamlit.io and connect the GitHub account that owns Jerry. Review the private repository permissions before accepting. Keep the app private while testing.
2. Choose Create app → Yup, I have an app. Select vedaanshberia-svg/Jerry, branch main, main file streamlit_app.py and Python 3.12 in Advanced settings. Deploy. Until JERRY_ORIGIN is configured the app shows setup instructions.
3. Copy the permanent HTTPS app address. Follow SETUP.md to create the Supabase profile table and configure the Google provider. Use the app address as the Site URL and append /auth/finish to it for the Supabase redirect allowlist. Google’s redirect for authentication is the URL supplied by Supabase.
4. Under the app’s Settings → Secrets, replace the example values below. Save and reboot. Keep secrets in the dashboard. Never commit credentials.

```toml
JERRY_ORIGIN = "https://your-selected-name.streamlit.app"
SUPABASE_URL = "https://your-project-ref.supabase.co"
SUPABASE_PUBLISHABLE_KEY = "sb_publishable_replace_me"
```

The origin must match the app address exactly with no path or trailing slash. Add the optional Google and AI settings described in SETUP.md only for features you plan to use. A private app has a Streamlit access check before Jerry’s Google sign-in.

Streamlit Cloud can restart or sleep. In-memory sessions and queued actions end on restart. Local SQLite data can be lost on redeploy. Use a persistent database before relying on the device limit. Verify Google sign-in and the download from the deployed address before inviting users.

For a local launch set JERRY_ORIGIN to http://127.0.0.1:8765 and run
```
python -m pip install -r requirements.txt
python -m streamlit run streamlit_app.py --server.address=127.0.0.1 --server.port=8765
```
Run python streamlit_checks.py with port 8765 free and without local secrets to test startup and routes.
