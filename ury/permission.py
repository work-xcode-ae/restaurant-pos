import frappe

APP_ROLES = {"System Manager", "URY Manager", "URY Captain", "URY Cashier"}


def check_app_permission():
	return frappe.session.user == "Administrator" or bool(APP_ROLES.intersection(frappe.get_roles()))
