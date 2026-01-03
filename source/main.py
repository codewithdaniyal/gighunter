from source.cli.menu import GigHunterCLI

def main():
    """
    Main entry point for the GigHunter CLI application.
    """
    app = GigHunterCLI()
    try:
        app.main_menu()
    except KeyboardInterrupt:
        print("\nExiting GigHunter... Goodbye!")

if __name__ == "__main__":
    main()
