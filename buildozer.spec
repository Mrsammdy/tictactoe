[app]

# (str) Title of your application
title = Tic Tac Toe

# (str) Package name
package.name = tictactoe

# (str) Package domain (needed for android packaging)
package.domain = org.game

# (list) Source files to include (let it include python and audio/assets if you get am)
source.include_exts = py,png,jpg,kv,atlas,wav,mp3

# (list) Application requirements
# comma separated e.g. requirements = python3,kivy
requirements = python3,kivy

# (str) Supported orientations
orientation = portrait

# (list) Permissions
android.permissions = INTERNET

[buildozer]

# (int) Log level (0 = error only, 1 = info, 2 = debug (with command output))
log_level = 2
