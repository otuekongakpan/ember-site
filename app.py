from flask import Flask, request, render_template
from html import escape
import requests
import os
from threading import Thread
import resend

app = Flask(__name__)

GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbyT1M3SNEqo0svvyj_w16Om3TMP7KFqB3sv9VqtnxV11kKSKCrlTHm3trAm-mcCLl_g/exec"

# Update this when the Ember domain is live
SITE_URL = "https://dazlflow-app.onrender.com/"


def send_welcome_email(name, email):
    try:
        resend.Emails.send({
            "from": "Ember <onboarding@resend.dev>",
            "to": [email],
            "subject": "You're on the Ember waitlist",
            "html": f"""
                <p>Hi {escape(name)},</p>
                <p>You're on the Ember founding waitlist. Thank you.</p>
                <p>Ember is a streaming platform for independent music. It listens to your mood, and artists keep 85% of what they earn. We're in the foundation phase right now, and we'll email you about beta access and updates as they're ready.</p>
                <p>Until then, have a look around: <a href="{SITE_URL}">{SITE_URL}</a></p>
                <p>Talk soon,<br>The Ember Team</p>
            """
        })
    except Exception as e:
        print(f"Background email error: {e}")


@app.route('/support')
@app.route('/fuel-the-flow')  # old link still works
def support():
    return render_template('fuel.html')


@app.route('/', methods=['GET', 'POST'])
def index():
    if request.method == 'GET':
        return render_template('index.html')

    name = request.form.get('name', '').strip()
    email = request.form.get('email', '').strip().lower()

    if not name or not email:
        return "Please provide both a name and a valid email address.", 400

    try:
        response = requests.post(GOOGLE_SHEET_URL, data={'name': name, 'email': email}, allow_redirects=True, timeout=15)
        result = response.json()

        if result.get("status") == "success":
            Thread(target=send_welcome_email, args=(name, email)).start()
            return render_template('thankyou.html')

        return f"Error: {result.get('message', 'Unknown error')}", 500
    except Exception as e:
        return f"Server error: {str(e)}", 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=os.environ.get('FLASK_DEBUG') == '1')
