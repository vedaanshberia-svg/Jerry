# Jerry · Local Windows assistant

1. Download the GitHub ZIP and extract the whole folder. Use Python 3.12 with pip.
2. Double-click **Start Jerry.cmd** and keep the window open. The first launch installs packages into a private virtual environment. Wait for **Jerry is ready**. Open http://127.0.0.1:8765 if your browser does not open. The Windows launcher runs FastAPI directly. Streamlit remains optional.
3. On **Download.html**, click **Download Jerry**. You can also open this page directly from the folder. The browser saves **Open-Jerry.html**, a small shortcut with no credentials.
4. Open the newly downloaded file in Downloads. Replace any old shortcut. Choose **Continue with Google**. First-time owners need to configure [Supabase](SETUP.md) first. After sign-in, **Jerry.html** opens the chat. The shortcut requires the server to be running.
5. Try “open calculator” or “remind me to study in 10 minutes”. Review the request and choose Allow or Decline. Windows app launches also ask for confirmation on the desktop. Calculator, Notepad and Paint are supported when installed. Use **Try Bubble.cmd** for the floating shortcut. Press Ctrl+C in the server window to stop.

The server runs on this computer only. Google authentication, optional AI and connected services require internet access. GitHub is only for downloading code. A local browser session cannot control arbitrary apps, access every conversation or run unrestricted commands. Local mode requires individual permission for each mailbox read and send. Background email rules are disabled locally.

### If the browser says the site cannot be reached

Start Jerry.cmd in the newly extracted folder. A shortcut alone cannot start a local server. Wait for the ready message. If the port is busy, close an older Jerry server window and try again. If Python setup fails, check the installation message and your internet connection. If the browser blocks the shortcut’s local check, use the manual sign-in link after the server is ready. Keep credentials private.

[Manual local launch instructions](STREAMLIT.md)

Save a voice name and email address in Write. Type “Send an invitation to Sam” and provide the topic when asked. Approve sharing the topic with OpenAI. Change the result, choose the desired Gmail sender and review the final email. To switch senders, connect the second Google account under Inbox before composing. The second grant is send-only for this session. It does not change the primary Google account, inbox or automation identity. Sender selection is shown before sending. Do not put secrets into the website, source or repository.

### Tools and limitations
Ask a question, translate into English, remember a tone, save one command shortcut, undo the last local reminder-list edit or hear a local briefing about reminders and open orders. These preferences use browser storage. The history shows selected session actions. For recording, approve the microphone, stop within 30 seconds, then approve transcription. Check the returned words before submitting. Speech and screenshot tools use the configured OpenAI API key and may incur charges. Only upload non-sensitive content. The standard microphone uses browser speech recognition.

Use Devices to request one of six supported websites on a second connected device. The recipient must approve within two minutes. No remote shell, unattended installations or control of arbitrary apps. To download a file type Download followed by an HTTPS link to a JPG, PNG, TXT, PDF or MP4 under 25 MB. Browser access rules apply. Never rely on a filename or link check alone for safety.

The emergency directory is incomplete. There is no live verification of local emergency services. Use a phone directly for emergencies.

### Test commands
Run python checks.py, python device_checks.py, python rule_checks.py, python upload_checks.py and python package_checks.py. Run each .cjs file using Node. See test-results-local.txt for mock test coverage. The browser and Android device checks are separate. The hosted desktop ZIP excludes development tests and live configuration.

## Start locally
1. Install Python 3.12. In the extracted directory run the commands below (use python3 on macOS).
2. Complete SETUP.md first. For optional mailbox and calendar permissions, in Google Cloud create a project. Enable Gmail API and Google Calendar API. Configure OAuth consent and add your account as a test user. Create a Web application OAuth client with the exact authorised redirect URI http://127.0.0.1:8765/callback. Only request the permissions you need. School accounts may require administrator permission.
3. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET privately in your environment or host secret manager. Optionally set JERRY_OWNER_EMAIL to your Google email to limit sign-ins. OPENAI_API_KEY enables the optional AI draft button. Never commit secrets, put them in browser scripts or send them in chat. Do not use a shared AI key on an open public instance. API usage may cost money.

    python -m venv .venv

On Windows PowerShell:

    .venv\Scripts\python.exe -m pip install -r requirements.txt
    .venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8765 --no-access-log

On macOS or Linux:

    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8765 --no-access-log

Open http://127.0.0.1:8765 in your browser. Without credentials, the page reports setup is needed. To use the optional desktop companion instead of the uvicorn command, run the same environment's Python with Jerry.pyw. It needs Tk. Right-click the floating tile to quit. App launching is limited to a fixed list and requires a second native confirmation. Never host the companion publicly.

## Phones and tablets
Deploy the web server only behind HTTPS on a trusted host. Set JERRY_ORIGIN to the exact HTTPS origin without a path, register that origin plus /callback in Google Cloud, and set JERRY_OWNER_EMAIL before sharing. Use one worker and a private pilot. Run python -m uvicorn server:app --host 0.0.0.0 --port 8000 --workers 1 --no-access-log behind the proxy. Keep OAuth query strings out of proxy logs and configure rate limits. Open the HTTPS address on the device. Use Add to Home Screen in the browser where available. The manifest and icons support a web shortcut. No offline mode, system-wide mobile overlay or native phone controls. Voice depends on browser support and may use online transcription.

## Use
Sign in with Google. In Account connect each permission you want before editing. Permissions are separate for reading Gmail, sending Gmail, checking availability and adding events. Google redirects reset unsaved fields. Sessions and tokens stay in server memory up to one hour, expire on restart and are discarded on logout. To revoke a grant permanently remove access in your Google account.

Use Check my inbox to load up to five recent email previews after approval. Previews may omit important details. Review the original message before making commitments. Select a message, verify the address and edit the subject and text. Gmail sends a new email, not a threaded reply. Review & send Gmail displays the final recipient and exact text. Allow once applies only to that preview for two minutes. Decline cancels it. The other draft button opens a link in a separate app and can leave text in browser history. Manual mode does not monitor the inbox. Optional Gmail modes are described above. No direct personal WhatsApp API connection.

Draft with AI shares only the displayed incoming text with OpenAI after approval. AI can be wrong and cannot execute commands. Group detection uses heuristics. Check Google in Agenda checks one hour on your primary calendar. Add to Google creates a one-hour event. Reminders use unencrypted local browser storage, persist after logout and require the page awake. Use only on a trusted device. Close other tabs when signing out.

## Tests
Run python checks.py, then node interface-checks.cjs with Node 22+. These isolate providers and exercise permission logic and a simulated DOM. Optional real-browser test in a separate development environment with a free port 8765: install playwright with pip, run python -m playwright install chromium, then python browsers.py. Never deploy the test scripts as a server.

Before a public launch, complete Google review as applicable, add production session storage and rate limits, review privacy and retention, and verify real devices and API responses.

## Version 3 • permissions and scam checks
A web action always asks again, even for a known site. Declining closes that request. This governs actions initiated in Jerry only. Jerry cannot intercept a system install or an external browser click. New domains do not inherit past approvals. Review the full destination and use an independently known official site if in doubt. The link checker makes no network requests. It flags selected lookalikes, short links, redirects disguised as user info and non-HTTPS addresses. It cannot inspect remote content, redirects, ownership or reputation.

Check message compares a typed address or number with contacts you save manually within Jerry. It does not read your address book. Saved contacts do not authenticate senders. Jerry hides likely codes in Gmail previews and blocks likely codes in its draft and send paths. Detection uses simple patterns including 4–8 digit numbers and may miss obfuscated codes or block normal dates. Never paste credentials, private tokens or OTPs. No keyboard or OTP monitoring. OpenAI drafting sends text only after approval.

Delivery updates are suggestions extracted from the five approved Gmail previews or a message pasted into the reply desk. Review sender and order in the merchant app. Save under an order nickname, then reuse it for later updates. To set a reminder use a future time. To add a separate Calendar event use Calendar beside the saved delivery, verify time, and confirm Add to Google. Deleting the order does not remove a Google event. No carrier feed, live location or automatic background updates. Orders and manual contacts stay in browser storage after sign-out. Remove them before sharing a device.

## Android research build • separate from the website
Open android/ in Android Studio with Android SDK 35, Gradle 8.11.1 and JDK 17. This is source only, with no Gradle wrapper bundled. Use a compatible local Gradle distribution. Build the app module in an isolated development environment before testing on a device. Do not distribute it without testing and privacy and platform review.

Jerry Local is an offline utility with no sign-in, cloud connection, contact or Internet permission. Android notification access is a broad system grant. The service does not record a history or process incoming notifications in background callbacks. The Review screen requests the active notification set only for user-initiated operations. Review app identifiers first, then authorise previews per app, then separately approve the exact reply. Close the preview or switch away to clear the screen. Revoke system access from Notification access settings. Android may restrict access. Never bypass those restrictions.

Only current personal-profile message notifications with a single compatible system reply action are supported. Eligibility depends on Android version, app version, device settings and message type. WhatsApp is a candidate, not guaranteed. A new app appears on the next manual scan only if it exposes an eligible notification. Sender display names, group metadata and conversation identity cannot be independently authenticated. No delivery receipt. Use the original app if uncertain. The mobile website instead supports a WhatsApp draft handoff and the system share sheet on supported browsers. Neither sends by itself.

## Additional checks
Run node safety-checks.cjs. For Java syntax only use Java 21 with java Parse.java followed by the two source paths. This does not compile against Android APIs. The release still requires device testing, end-to-end provider tests, abuse protections, account isolation review, updated target SDK review and incident handling before being sold.

## Version 4 • speak or type
Open the signed-in web app. Tap the orb, approve one microphone use and speak in English. Speech recognition may be processed online by the browser. The transcript is parsed automatically. A command cannot approve its own action. Read the exact recipient, wording and time shown. Decline if anything is wrong.

- “Check my inbox” loads up to five previews after approval. Select Review before saying “Reply yes”. For Gmail this prepares a new email for the displayed recipient.
- “Text Sam saying I’m on my way” and “WhatsApp Sam saying I’ll be late” prepare a device handoff. In Reply desk enter the number including + and country code and a voice name, then choose Save / forget voice name. Names are stored separately from Jerry contacts in this browser. Confirm Send inside the destination app. Some devices ignore prefilled body text. No SMS inbox access from the website.
- “Am I free tomorrow at 6 pm?” checks one hour on your primary Google calendar. It never promises availability to someone else.
- “Schedule basketball Friday at 4 pm” requests a one-hour Google Calendar event.
- “Remind me to study in 20 minutes” sets a local reminder that needs the page open and awake.
- “Set a Google reminder for homework tomorrow at 5 pm” requests a five-minute event marked free, with a popup at the start. Enable the Add events permission first. Google Calendar notifications must be enabled on your device.
- Say today, tomorrow, a weekday, or use YYYY-MM-DD followed by “at 6 pm” or “at 18:00”. Check time zones. Use the manual date picker for unsupported wording. The parser uses patterns and dates may be misinterpreted.
- The Android notification utility is separate. Its reply field can use keyboard dictation if your keyboard supports it. No always-on wake word or silent sending.

Run node command-checks.cjs for 1,000 simulated transcript cases per time zone. The tests substitute a DOM, speech recogniser and provider responses. They do not test audio quality, network credentials, real messages or physical devices. See test-results-local.txt.

## Version 5 • three connected profiles
Use a single HTTPS deployment and one persistent SQLite database for all devices. Set JERRY_DB to a private writable path outside the web root. Default is .jerry-devices.sqlite3 in the server user's home. Keep one worker. Separate local installations have separate limits. This limits registrations for a verified Google account by browser profile, not physical hardware, downloads or the separate offline Android utility.

Sign in on each browser. Devices shows three slots. Rename the current profile, or remove a registration to sign it out. Sign-out alone keeps its slot. Clearing cookies loses its device identifier. Remove old slots before clearing all browsers. If all slots are lost an authorised administrator must reset the registrations after identity verification. No self-service recovery yet. The registry stores a hashed Google subject, random identifier, hashed device cookie, label and last check-in. Heartbeats run approximately every 25 seconds while the app is open. Sessions expire after about one hour. A 65-second timeout shows Unreachable. This never proves the device is powered off.

To move a note, have both devices signed in to the same server. Type plain text in Devices and choose Offer note, then allow. Review and save on the receiving device within five minutes. Files are text only and held in server memory until collected, declined or expired. No end-to-end encryption. Avoid secrets. Email text to myself requests a Gmail send approval using your account email. This does not remotely execute commands, start computers or fetch arbitrary files.

## Reply decisions
In approved Gmail previews choose Reply? to see an approval prompt, or Review to add your own facts first. Promotions and unmonitored addresses get cautions. Classifications are advisory. Yes, draft sends the shown text to OpenAI for a suggestion. Edit before selecting Review & send Gmail, then confirm the exact email separately. The model only sees the preview and supplied context. Verify facts and sender addresses. Gmail sends a new email. No automatic background replies. For other services paste the message in Reply desk and choose Email app, SMS, WhatsApp or Share reply. Finish in the destination app. Direct replies on Android still depend on supported notifications and require device testing.

Run python device_checks.py alongside the previous checks. tests use isolated temporary databases. The source is for evaluation only. No live provider tests, physical-device delivery or production readiness assessment.

## Version 6 • device status, calls, social and media
Sign in to the same persistent Jerry host on up to three browser profiles. Registrations remain in SQLite until removed. The browser may expire cookies earlier than requested. Reauthenticate and remove any obsolete registration when necessary. Time passing alone does not erase the server registry. Jerry cannot wake a computer or distinguish a powered-off device from a sleeping one, lost internet or a closed tab. Device status uses a recent heartbeat and can lag. Remote note offers require a recent heartbeat and approval on the receiving device.

Choose your location in Local emergency numbers or Calls. It is saved in this browser. Update it under Calls when travelling. Tap the microphone and say “Call” to be prompted for a number. Tap again within 30 seconds and give the digits or an exact saved voice name. Check the digits before opening your phone’s dialler. No live emergency tests. For real emergencies use the phone directly. Jerry is not an emergency service. It cannot locate you, dispatch help or call silently.

The directory includes 189 country or territory records across 249 choices. The 5,046 subdivisions come from Debian iso-codes ISO 3166-2, regrouped by country in regions.js under LGPL 2.1 or later. See licenses/. There are 33 separate Indian regional source records. Missing services use the national entry where available. National entries can have limited network or geographic coverage. No number is guessed for countries without an entry. See emergency-sources.md and the links in regions.js. Additional sources follow.
- India https://www.gov.uk/foreign-travel-advice/india/getting-help
- Telangana https://www.telangana.gov.in/contacts/
- European Union https://digital-strategy.ec.europa.eu/en/policies/112
- United Kingdom https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers
- United States https://www.911.gov/calling-911/
- Australia https://kids.triplezero.gov.au/about/
- New Zealand https://www.police.govt.nz/call-111
- Singapore https://www.gov.uk/foreign-travel-advice/singapore/getting-help

Say “Connect with Sam on Instagram and write asking about the assignment”. Review and edit the draft. Allow & copy puts the text on the clipboard and opens the inbox. Verify the account, choose the person and press Send there. Personal social inboxes are not connected via an API. Clipboard data may persist.

Enable Google Photos Library API and YouTube Data API v3 for the OAuth project and add the photoslibrary.appendonly and youtube.upload scopes. Connect each permission separately in Account before choosing files. “Create an album called Holidays” creates a Google Photos album after confirmation. For other phrasing use “Create album called Holidays”. Select a JPG, PNG or MP4 in Media, check the album name, then “Upload this photo to album Holidays”. Only albums created and indexed by this Jerry server are available. Albums may have sharing settings outside Jerry. “Create a new YouTube channel” opens the account channel selector. Complete setup in YouTube. “Upload this video to YouTube” uses the selected MP4 and title, private visibility only. Review Google permissions and the selected channel first. Up to 25 MB per item through server memory. Avoid public deployment without request limits, storage and abuse review. File type checks are limited to basic signatures.

Run node phone-checks.cjs and python upload_checks.py in addition to earlier suites. File tests simulate provider replies with synthetic byte strings. Actual speech, physical device calls and live uploads have not been verified.
