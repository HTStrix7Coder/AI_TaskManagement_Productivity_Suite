import smtplib
from email.mime.text import MIMEText

def send_email(to_email: str, subject: str, body: str):
    sender_email = "harinderant077@gmail.com"
    sender_password = "dakq jzos krzn yawi"  # Use App Password (NOT normal password)

    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = sender_email
    msg["To"] = to_email

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, sender_password)
            server.send_message(msg)
        print("Email sent successfully.")
    except Exception as e:
        print(f"Error sending email: {e}")
