import json
import os
from datetime import datetime
from typing import List, Optional
from source.models.application import Application

class ApplicationService:
    """
    Handles persistence and high-level operations for job applications.
    """
    def __init__(self, storage_path: str = "data/applications.json"):
        self.storage_path = storage_path
        self._ensure_storage_exists()

    def _ensure_storage_exists(self):
        """Creates the data directory and JSON file if they don't exist."""
        os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
        if not os.path.exists(self.storage_path):
            self._save_to_file([])

    def _save_to_file(self, applications: List[Application]):
        """Helper to write applications to the JSON file."""
        with open(self.storage_path, 'w') as f:
            json.dump([app.to_dict() for app in applications], f, indent=4)

    def _load_from_file(self) -> List[Application]:
        """Helper to read applications from the JSON file."""
        try:
            with open(self.storage_path, 'r') as f:
                data = json.load(f)
                return [Application.from_dict(item) for item in data]
        except (FileNotFoundError, json.JSONDecodeError):
            return []

    def create_application(self, application: Application) -> Application:
        """Adds a new application to storage."""
        applications = self._load_from_file()
        applications.append(application)
        self._save_to_file(applications)
        return application

    def list_applications(self, status: Optional[str] = None) -> List[Application]:
        """Returns all applications, optionally filtered by status."""
        applications = self._load_from_file()
        if status:
            applications = [app for app in applications if app.status.value == status]
        return applications

    def get_application(self, app_id: str) -> Optional[Application]:
        """Retrieves a single application by ID."""
        applications = self._load_from_file()
        for app in applications:
            if app.id == app_id:
                return app
        return None

    def update_application(self, updated_app: Application) -> bool:
        """Updates an existing application."""
        applications = self._load_from_file()
        for i, app in enumerate(applications):
            if app.id == updated_app.id:
                updated_app.updated_at = datetime.now()
                applications[i] = updated_app
                self._save_to_file(applications)
                return True
        return False

    def delete_application(self, app_id: str) -> bool:
        """Removes an application from storage."""
        applications = self._load_from_file()
        initial_count = len(applications)
        applications = [app for app in applications if app.id != app_id]
        if len(applications) < initial_count:
            self._save_to_file(applications)
            return True
        return False

    def search_applications(self, query: str) -> List[Application]:
        """Searches applications by company or position (case-insensitive)."""
        applications = self._load_from_file()
        query = query.lower()
        return [
            app for app in applications
            if query in app.company.lower() or query in app.position.lower()
        ]
