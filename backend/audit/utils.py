import logging
from audit.models import AuditLog

logger = logging.getLogger('healthqueue')

def log_action(user, action, module, description, request=None):
    """
    Helper function to record system audit logs.
    Saves to the database and outputs to the application logger.
    """
    ip_address = None
    if request:
        # Get client IP address
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip_address = x_forwarded_for.split(',')[0].strip()
        else:
            ip_address = request.META.get('REMOTE_ADDR')

    try:
        # Log to Database (check if user is authenticated)
        db_user = user if (user and user.is_authenticated) else None
        AuditLog.objects.create(
            user=db_user,
            action=action,
            module=module,
            description=description,
            ip_address=ip_address
        )
    except Exception as e:
        logger.error(f"Failed to write audit log: {str(e)}")

    # Also log to system file
    username = user.username if (user and user.is_authenticated) else "Anonymous"
    logger.info(f"[AUDIT] User: {username} | Action: {action} | Module: {module} | Description: {description} | IP: {ip_address}")
