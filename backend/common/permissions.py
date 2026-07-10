from rest_framework import permissions

class IsActiveAccount(permissions.BasePermission):
    """
    JWT auth alone doesn't re-check is_active per request — a blocked
    user's already-issued access token otherwise keeps working until it
    expires. Wired into REST_FRAMEWORK's DEFAULT_PERMISSION_CLASSES
    alongside IsAuthenticated so a block takes effect immediately, not
    just on the next login. AllowAny views (login, signup, etc.)
    override permission_classes entirely and are unaffected.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_active)

class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_admin)

class IsFaculty(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_faculty)

class IsStudent(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_student)

class IsFacultyOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.is_faculty or request.user.is_admin))

class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Object-level permission to only allow owners of an object (student looking at their own profile/attendance) or admins to edit/view it.
    Requires the view to correctly pass the user_id or student_id to check against.
    """
    def has_object_permission(self, request, view, obj):
        if request.user.is_admin:
            return True
        
        # Depending on the model, it might be related differently. 
        # For a User object:
        if hasattr(obj, 'email') and hasattr(obj, 'role'):
            return obj == request.user
            
        # For a Student object:
        if hasattr(obj, 'user'):
            return obj.user == request.user
            
        # For AttendanceRecord:
        if hasattr(obj, 'student'):
            return obj.student.user == request.user

        return False


class IsInOrganization(permissions.BasePermission):
    """
    Object-level defense-in-depth on top of TenantScopedViewSet's queryset
    filter — belt and suspenders in case a view ever fetches an object by a
    path that bypasses get_queryset() (e.g. a custom @action).
    """
    def has_object_permission(self, request, view, obj):
        obj_org_id = getattr(obj, 'organization_id', None)
        return bool(
            request.user
            and request.user.is_authenticated
            and obj_org_id is not None
            and obj_org_id == request.user.organization_id
        )
