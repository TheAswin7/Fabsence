"""
Django settings for Student Attendance Management System.
"""

import os
from urllib.parse import urlparse, unquote
from pathlib import Path
from decouple import config, Csv
from datetime import timedelta

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Security
SECRET_KEY = config('SECRET_KEY', default='django-insecure-replace-this-in-production')
DEBUG = config('DEBUG', default=False, cast=bool)
if not DEBUG and SECRET_KEY.startswith('django-insecure'):
    raise ValueError("Set a strong SECRET_KEY in production before starting Django")
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='127.0.0.1,localhost', cast=Csv())

# Render provides the external hostname automatically.
RENDER_EXTERNAL_HOSTNAME = os.environ.get('RENDER_EXTERNAL_HOSTNAME')
if RENDER_EXTERNAL_HOSTNAME and RENDER_EXTERNAL_HOSTNAME not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append(RENDER_EXTERNAL_HOSTNAME)

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third party apps
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',

    # Local apps
    'apps.organizations',
    'apps.accounts',
    'apps.academics',
    'apps.attendance',
    'apps.reports',
    'apps.notifications',
    'apps.billing',
    'apps.messaging',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'
ASGI_APPLICATION = 'config.asgi.application'

# Database configuration
# Set DATABASE_URL in your .env file (see .env.example) — never hardcode real
# credentials here, this file is committed to version control.
DATABASE_URL = config("DATABASE_URL", default="").strip()

# Prefer a full MySQL URL when supplied. Otherwise use the MYSQL* variables
# provided by Railway (or local .env configuration).
if DATABASE_URL:
    parsed_db_url = urlparse(DATABASE_URL)
    if parsed_db_url.scheme != "mysql":
        raise ValueError("DATABASE_URL must use the mysql:// scheme")
    db_config = {
        "name": unquote(parsed_db_url.path.lstrip("/")),
        "user": unquote(parsed_db_url.username or ""),
        "password": unquote(parsed_db_url.password or ""),
        "host": parsed_db_url.hostname or "127.0.0.1",
        "port": parsed_db_url.port or 3306,
    }
else:
    db_config = {
        "name": config("MYSQLDATABASE", default="student_attendance"),
        "user": config("MYSQLUSER", default="root"),
        "password": config("MYSQLPASSWORD", default=""),
        "host": config("MYSQLHOST", default="127.0.0.1"),
        "port": config("MYSQLPORT", default=3306, cast=int),
    }

# CONN_MAX_AGE keeps a DB connection open and reuses it across requests
# instead of paying a fresh TCP+TLS+auth handshake every single request —
# with a remote database (e.g. Railway), that handshake is the dominant
# cost of a "slow" request, far more than the query itself. 0 (Django's
# default) means "new connection per request", which is fine for a DB on
# localhost but very costly for a remote one.
CONN_MAX_AGE = config("CONN_MAX_AGE", default=60, cast=int)
CONN_HEALTH_CHECKS = True

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",
        "NAME": db_config["name"],
        "USER": db_config["user"],
        "PASSWORD": db_config["password"],
        "HOST": db_config["host"],
        "PORT": db_config["port"],
        "CONN_MAX_AGE": CONN_MAX_AGE,
        "CONN_HEALTH_CHECKS": CONN_HEALTH_CHECKS,
        "OPTIONS": {
            "charset": "utf8mb4",
            "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    }
}

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# Custom user model
AUTH_USER_MODEL = 'accounts.User'

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'static'
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'
MEDIA_URL = 'media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
        'common.permissions.IsActiveAccount',
    ),
    'EXCEPTION_HANDLER': 'common.exceptions.custom_exception_handler',
    'DEFAULT_PAGINATION_CLASS': 'common.pagination.StandardResultsSetPagination',
    'PAGE_SIZE': 1000,
}

# Simple JWT Configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'AUTH_HEADER_NAME': 'HTTP_AUTHORIZATION',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}

# CORS Configuration — allows React dev server
CORS_ALLOWED_ORIGINS = config(
    'CORS_ALLOWED_ORIGINS',
    default='http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174',
    cast=Csv()
)
# Add the deployed frontend URL in CORS_ALLOWED_ORIGINS on the Render dashboard.
CORS_ALLOW_CREDENTIALS = True

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_SSL_REDIRECT = config('SECURE_SSL_REDIRECT', default=True, cast=bool)

# Custom Settings
LATE_COUNTS_AS_PRESENT = config('LATE_COUNTS_AS_PRESENT', default=True, cast=bool)
LOW_ATTENDANCE_THRESHOLD = config('LOW_ATTENDANCE_THRESHOLD', default=75.0, cast=float)

# Email — used to send password-reset OTPs. With no EMAIL_HOST_USER set,
# emails are printed to the runserver console instead of actually sent,
# so the OTP flow works out of the box in dev with zero setup.
EMAIL_HOST_USER = config('EMAIL_HOST_USER', default='')
EMAIL_BACKEND = config(
    'EMAIL_BACKEND',
    default='django.core.mail.backends.smtp.EmailBackend' if EMAIL_HOST_USER
    else 'django.core.mail.backends.console.EmailBackend',
)
EMAIL_HOST = config('EMAIL_HOST', default='smtp.gmail.com')
EMAIL_PORT = config('EMAIL_PORT', default=587, cast=int)
EMAIL_HOST_PASSWORD = config('EMAIL_HOST_PASSWORD', default='')
EMAIL_USE_TLS = config('EMAIL_USE_TLS', default=True, cast=bool)
DEFAULT_FROM_EMAIL = config('DEFAULT_FROM_EMAIL', default=EMAIL_HOST_USER or 'noreply@student-attendance.local')
