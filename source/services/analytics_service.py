from typing import List, Dict, Optional
from source.models.application import Application, Status, Platform

class AnalyticsService:
    """
    Provides insights and statistics based on application data.
    """
    @staticmethod
    def get_salary_stats(applications: List[Application]) -> Dict:
        """Calculates average, min, and max salaries."""
        salaries = []
        for app in applications:
            if app.salary_min:
                salaries.append(app.salary_min)
            if app.salary_max:
                salaries.append(app.salary_max)

        if not salaries:
            return {"avg": 0, "min": 0, "max": 0, "count": 0}

        return {
            "avg": sum(salaries) / len(salaries),
            "min": min(salaries),
            "max": max(salaries),
            "count": len(salaries)
        }

    @staticmethod
    def get_platform_success_rates(applications: List[Application]) -> Dict[str, Dict]:
        """Calculates success rates per platform (Interviews/Offers per application)."""
        stats = {}
        for platform in Platform:
            platform_apps = [app for app in applications if app.platform == platform]
            count = len(platform_apps)
            if count == 0:
                continue

            interviews = len([app for app in platform_apps if app.status in [Status.INTERVIEW, Status.OFFER, Status.ACCEPTED]])
            offers = len([app for app in platform_apps if app.status in [Status.OFFER, Status.ACCEPTED]])

            stats[platform.value] = {
                "total": count,
                "interview_rate": (interviews / count) * 100,
                "offer_rate": (offers / count) * 100
            }
        return stats

    @staticmethod
    def get_status_distribution(applications: List[Application]) -> Dict[str, int]:
        """Returns the count of applications in each status."""
        dist = {status.value: 0 for status in Status}
        for app in applications:
            dist[app.status.value] += 1
        return dist
