from rest_framework import permissions


class UnderStudentLimit(permissions.BasePermission):
    """
    Blocks creating a new Student once an organization has hit its plan's
    max_students. Only meaningful on the 'create' action — read/update/delete
    are unaffected. If an org somehow has no subscription yet, fail open
    (don't block signups/admin work over a billing data gap).
    """

    message = "You've reached your plan's student limit. Upgrade your plan to add more students."

    def has_permission(self, request, view):
        if view.action != 'create':
            return True

        org = request.user.organization
        subscription = getattr(org, 'subscription', None)
        if subscription is None:
            return True

        # Import here to avoid a hard dependency from billing -> academics
        # at module load time (academics already depends on organizations).
        from apps.academics.models import Student

        current_count = Student.objects.filter(organization=org).count()
        return current_count < subscription.plan.max_students
