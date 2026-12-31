import frappe
from frappe import _


def get_branding():
	"""Name, logo and tab icon for the URY web screens, taken from the site's own settings."""
	website = frappe.get_cached_doc("Website Settings")
	logo = frappe.db.get_single_value("Navbar Settings", "app_logo") or website.app_logo or ""

	favicon = website.favicon
	if not favicon or favicon == "attach_files:":
		favicon = logo or "/assets/frappe/images/frappe-favicon.svg"

	return {
		"app_name": website.app_name or frappe.get_system_settings("app_name") or _("POS"),
		"app_logo": logo,
		"favicon": favicon,
	}
