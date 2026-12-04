grovejoystick.init(GroveJoystickPins.P1, GroveJoystickPins.P2);

grovejoystick.onKey(GroveJoystickKey.Press, function () {
    basic.showIcon(IconNames.Yes);
});

basic.forever(function () {
    if (grovejoystick.isKey(GroveJoystickKey.Up)) {
        basic.showArrow(ArrowNames.North);
    } else if (grovejoystick.isKey(GroveJoystickKey.Down)) {
        basic.showArrow(ArrowNames.South);
    }
    basic.pause(100);
});
