from ury.branding import get_branding

no_cache = 1


def get_context(context):
	context.ury_branding = get_branding()
	return context
