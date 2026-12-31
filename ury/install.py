import click

from ury.setup import after_install as setup


def after_install():
    try:
        print("Setting up XPOS...")
        setup()
        
        click.secho("Thank you for installing XPOS!", fg="green")

        
    except:
        pass
     
