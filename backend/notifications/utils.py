import logging
from notifications.models import Notification

logger = logging.getLogger('healthqueue')

def send_notification(user, title, message):
    """
    Creates an internal notification for a user.
    """
    try:
        Notification.objects.create(
            user=user,
            title=title,
            message=message
        )
        logger.debug(f"Notification sent to {user.username}: {title}")
    except Exception as e:
        logger.error(f"Failed to send notification: {str(e)}")
