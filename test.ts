let joystick = new grovejoystick.GroveJoystick();
basic.forever(() => {
    let key = joystick.read(GroveJoystickPins.P1, GroveJoystickPins.P2);
    basic.showNumber(key);
    basic.pause(250);
})