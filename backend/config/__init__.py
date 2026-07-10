import pymysql

pymysql.install_as_MySQLdb()

from common.compat import patch_template_context_copy

patch_template_context_copy()
