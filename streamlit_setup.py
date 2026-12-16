"""Shown when the host has not set the canonical address."""
from pathlib import Path
import streamlit as st

st.set_page_config(page_title='Jerry · Setup',page_icon='🟣')
st.image(str(Path(__file__).with_name('icon192.png')),width=80)
st.title('Jerry')
st.subheader('One more step before sign-in')
st.write('The server is running. The owner needs to connect the site address and Google sign-in through Supabase.')
with st.expander('Setup for the site owner'):
    st.write('Open App settings → Secrets and set JERRY_ORIGIN to this site’s HTTPS address without a trailing slash. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY, then restart the app.')
    st.write('Follow STREAMLIT.md in the project for the Google redirect settings. Keep credentials out of the repository.')
