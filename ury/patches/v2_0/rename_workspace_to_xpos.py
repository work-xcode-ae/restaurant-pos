import frappe


def execute():
	"""The URY workspace and its blocks were replaced by the XPOS ones, so remove the old records."""
	if not frappe.db.exists("Workspace", "XPOS"):
		return

	if frappe.db.has_column("User", "default_workspace"):
		frappe.db.set_value("User", {"default_workspace": "URY"}, "default_workspace", "XPOS", update_modified=False)

	for doctype, name in (
		("Workspace", "URY"),
		("Custom HTML Block", "URY POS"),
		("Custom HTML Block", "POS V1"),
	):
		if frappe.db.exists(doctype, name):
			frappe.delete_doc(doctype, name, force=True, ignore_permissions=True)
