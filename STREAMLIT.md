# Run Jerry locally with the open-source Streamlit library

Use Python 3.12. Open PowerShell inside the extracted Jerry folder containing requirements.txt. Run these commands one line at a time.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:JERRY_ORIGIN = "http://127.0.0.1:8765"
.\.venv\Scripts\python.exe -m streamlit run streamlit_app.py --server.address=127.0.0.1 --server.port=8765 --browser.gatherUsageStats=false
```

Open http://127.0.0.1:8765 on the same laptop. Keep PowerShell open. Press Ctrl+C to stop. On later runs repeat the final two lines. Only your computer can reach the loopback address.

The sign-in page displays a setup message until a Supabase project is configured. See SETUP.md for the local callback and Google provider configuration. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY privately in the same terminal before launching. Never commit credentials.

Run python streamlit_checks.py with port 8765 free and without local secrets for a simulated sign-in and route check. No real accounts or messages are used.

Streamlit Community Cloud is a separate service with an age requirement of 18. See https://streamlit.io/terms-of-use.
