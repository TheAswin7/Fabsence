"""
Runtime compatibility patches for third-party library / interpreter mismatches
that can't be fixed by a version bump alone. Applied from config/__init__.py
before Django finishes loading.
"""


def patch_template_context_copy():
    """
    Django 5.0's BaseContext.__copy__ (django/template/context.py) does
    `duplicate = copy(super())` to get a shallow clone without recursing into
    its own __copy__. On Python 3.14, copy.copy() no longer falls through a
    bare `super` proxy the same way, and raises:
        AttributeError: 'super' object has no attribute 'dicts' and no
        __dict__ for setting new attributes
    This crashes every admin change-form page (RequestContext.new() copies
    the context on every {% block %}/inclusion tag). Replace it with an
    equivalent copy that doesn't rely on that idiom.
    """
    from django.template.context import BaseContext

    def _copy(self):
        duplicate = self.__class__.__new__(self.__class__)
        duplicate.__dict__.update(self.__dict__)
        duplicate.dicts = self.dicts[:]
        return duplicate

    BaseContext.__copy__ = _copy
