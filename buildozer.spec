[app]

# (str) Title of your application
title = Tic Tac Toe

# (str) Package name
package.name = tictactoe

# (str) Package domain (needed for android packaging)
package.domain = org.game

# (str) Source directory where your main.py lives
source.dir = .

# (list) Source files to include
source.include_exts = py,png,jpg,kv,atlas,wav,mp3

# (str) Application versioning
version = 0.1

# (list) Application requirements
requirements = python3,kivy

# (str) Supported orientations
orientation = portrait

# (list) Permissions
android.permissions = INTERNET

[buildozer]
log_level = 2
