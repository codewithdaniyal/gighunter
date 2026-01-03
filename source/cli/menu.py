import os
from datetime import datetime
from source.models.application import Application, Platform, Status
from source.services.application_service import ApplicationService
from source.services.analytics_service import AnalyticsService

class GigHunterCLI:
    def __init__(self):
        self.service = ApplicationService()
        self.analytics = AnalyticsService()

    def clear_screen(self):
        os.system('cls' if os.name == 'nt' else 'clear')

    def print_header(self, title):
        print("=" * 50)
        print(f" {title.center(48)} ")
        print("=" * 50)

    def get_input(self, prompt, required=True):
        while True:
            val = input(f"{prompt}: ").strip()
            if not val and required:
                print("Error: This field is required.")
                continue
            return val

    def main_menu(self):
        while True:
            self.clear_screen()
            self.print_header("GigHunter - Application Tracker")
            print("1. Add New Application")
            print("2. View All Applications")
            print("3. Search Applications")
            print("4. Update Application Status")
            print("5. Delete/Archive Application")
            print("6. Analytics")
            print("q. Exit")

            choice = input("\nSelect an option: ").lower()

            if choice == '1':
                self.add_application_menu()
            elif choice == '2':
                self.view_applications_menu()
            elif choice == '3':
                self.search_menu()
            elif choice == '4':
                self.update_status_menu()
            elif choice == '5':
                self.delete_menu()
            elif choice == '6':
                self.analytics_menu()
            elif choice == 'q':
                print("Goodbye!")
                break
            else:
                input("Invalid option. Press Enter to try again...")

    def add_application_menu(self):
        self.clear_screen()
        self.print_header("Add New Application")

        company = self.get_input("Company")
        position = self.get_input("Position")

        print("\nPlatforms:")
        for p in Platform:
            print(f"- {p.value}")
        platform_str = self.get_input("Platform")
        try:
            platform = Platform(platform_str)
        except ValueError:
            platform = Platform.OTHER

        date_str = self.get_input("Date Applied (YYYY-MM-DD) [Default: Today]", required=False)
        if not date_str:
            date_applied = datetime.now().date()
        else:
            try:
                date_applied = datetime.strptime(date_str, "%Y-%m-%d").date()
            except ValueError:
                print("Invalid date format. Using today's date.")
                date_applied = datetime.now().date()

        salary_min = self.get_input("Min Salary (optional)", required=False)
        salary_max = self.get_input("Max Salary (optional)", required=False)

        app = Application(
            company=company,
            position=position,
            platform=platform,
            date_applied=date_applied,
            salary_min=int(salary_min) if salary_min.isdigit() else None,
            salary_max=int(salary_max) if salary_max.isdigit() else None
        )

        self.service.create_application(app)
        input("\nApplication added successfully! Press Enter to return...")

    def view_applications_menu(self):
        self.clear_screen()
        self.print_header("All Applications")
        apps = self.service.list_applications()
        self._display_apps(apps)
        input("\nPress Enter to return...")

    def search_menu(self):
        self.clear_screen()
        self.print_header("Search Applications")
        query = self.get_input("Enter company or position to search")
        apps = self.service.search_applications(query)
        self._display_apps(apps)
        input("\nPress Enter to return...")

    def update_status_menu(self):
        self.clear_screen()
        self.print_header("Update Status")
        apps = self.service.list_applications()
        self._display_apps(apps, show_index=True)

        if not apps:
            input("\nNo applications to update. Press Enter to return...")
            return

        idx = self.get_input("\nEnter the # to update status", required=True)
        if idx.isdigit() and 0 <= int(idx) < len(apps):
            app = apps[int(idx)]
            print("\nStatuses:")
            for s in Status:
                print(f"- {s.value}")
            new_status_str = self.get_input("New Status")
            try:
                app.status = Status(new_status_str)
                self.service.update_application(app)
                input("\nStatus updated! Press Enter to return...")
            except ValueError:
                input("\nInvalid status. Press Enter to return...")
        else:
            input("\nInvalid index. Press Enter to return...")

    def delete_menu(self):
        self.clear_screen()
        self.print_header("Delete Application")
        apps = self.service.list_applications()
        self._display_apps(apps, show_index=True)

        if not apps:
            input("\nNo applications to delete. Press Enter to return...")
            return

        idx = self.get_input("\nEnter the # to delete", required=True)
        if idx.isdigit() and 0 <= int(idx) < len(apps):
            app = apps[int(idx)]
            confirm = input(f"Are you sure you want to delete {app.company} - {app.position}? (y/n): ").lower()
            if confirm == 'y':
                self.service.delete_application(app.id)
                input("\nDeleted! Press Enter to return...")
        else:
            input("\nInvalid index. Press Enter to return...")

    def analytics_menu(self):
        self.clear_screen()
        self.print_header("Analytics & Insights")
        apps = self.service.list_applications()

        if not apps:
            input("\nNo data for analytics yet. Add some applications first!")
            return

        # Salary Stats
        salary_stats = self.analytics.get_salary_stats(apps)
        print("\n--- Salary Intelligence ---")
        print(f"Average: {salary_stats['avg']:,.2f} USD")
        print(f"Range  : {salary_stats['min']:,} - {salary_stats['max']:,} USD")
        print(f"Data pts: {salary_stats['count']}")

        # Status Distribution
        status_dist = self.analytics.get_status_distribution(apps)
        print("\n--- Application Funnel ---")
        for status, count in status_dist.items():
            print(f"{status:<10}: {count}")

        # Platform Performance
        platform_stats = self.analytics.get_platform_success_rates(apps)
        print("\n--- Platform Performance ---")
        print(f"{'Platform':<15} | {'Apps':<5} | {'Interview %':<12} | {'Offer %':<10}")
        print("-" * 50)
        for platform, stats in platform_stats.items():
            print(f"{platform:<15} | {stats['total']:<5} | {stats['interview_rate']:<12.1f}% | {stats['offer_rate']:<10.1f}%")

        input("\nPress Enter to return...")

    def _display_apps(self, apps, show_index=False):
        if not apps:
            print("No applications found.")
            return

        print(f"{'#' if show_index else 'ID':<4} | {'Company':<15} | {'Position':<15} | {'Status':<10} | {'Date':<10}")
        print("-" * 65)
        for i, app in enumerate(apps):
            display_id = str(i) if show_index else app.id[:4]
            print(f"{display_id:<4} | {app.company[:15]:<15} | {app.position[:15]:<15} | {app.status.value:<10} | {app.date_applied}")
