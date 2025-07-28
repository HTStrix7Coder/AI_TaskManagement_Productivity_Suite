from django.apps import AppConfig

class StoreConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'store'

    def ready(self):
        import store.signals
        # This ensures that the signals are imported and ready to use when the app is loaded.
        # The import statement is placed here to avoid circular imports.
