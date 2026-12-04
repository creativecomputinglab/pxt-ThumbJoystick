// Nur Pins, die der Calliope mini 3 analog LESEN kann.
// C17 (Grove A1 TX) und P3 sind auf dem Calliope mini 3 nur analog
// beschreibbar (PWM) und liefern beim Lesen keine Joystick-Werte.
enum GroveJoystickPins {
    //% block="C16 (A1 RX)"
    C16 = 20,
    //% block=P0
    P0 = 7,
    //% block=P1
    P1 = 8,
    //% block=P2
    P2 = 9
}

enum GroveJoystickKey {
    //% block=None
    None = 0,
    //% block=Up
    Up = 1,
    //% block=Down
    Down = 2,
    //% block=Left
    Left = 3,
    //% block=Right
    Right = 4,
    //% block=UpperLeft
    UL = 5,
    //% block=LowerLeft
    LL = 6,
    //% block=UpperRight
    UR = 7,
    //% block=LowerRight
    LR = 8,
    //% block=Press
    Press = 9
}


/**
 * Functions to operate Grove module.
 */
//% weight=10 color=#9F79EE icon="\uf108" block="Grove - Thumb JoyStick"
namespace grovejoystick {
    const joystickEventID = 3101;
    let lastJoystick = GroveJoystickKey.None;
    let pollingStarted = false;
    let pollXPin = GroveJoystickPins.P1;
    let pollYPin = GroveJoystickPins.P2;

    // Ordnet die Auswahl dem passenden AnalogPin des Boards zu
    function toAnalogPin(p: GroveJoystickPins): AnalogPin {
        switch (p) {
            case GroveJoystickPins.C16: return AnalogPin.C16;
            case GroveJoystickPins.P0: return AnalogPin.P0;
            case GroveJoystickPins.P1: return AnalogPin.P1;
            case GroveJoystickPins.P2: return AnalogPin.P2;
            default: return AnalogPin.C16;
        }
    }

    export class GroveJoystick
    {
        /**
         * Detect position from Grove - Thumb Joystick
         * @param xpin Pin connected to Grove - Thumb Joystick x pin
         * @param ypin Pin connected to Grove - Thumb Joystick y pin
         */
        //% blockId=grove_joystick_read block="%joystick|Read key of joystickon at|%xpin|and|%ypin"
        //% parts="grovejoystick"
        //% advanced=true
        read(xpin: GroveJoystickPins, ypin: GroveJoystickPins): number {
            let xdata = 0, ydata = 0, result = 0;

            xdata = pins.analogReadPin(toAnalogPin(xpin));
            ydata = pins.analogReadPin(toAnalogPin(ypin));

            if (xdata > 1000) {
                result = GroveJoystickKey.Press;
            }
            else if (xdata > 600) {
                if (ydata > 600) result = GroveJoystickKey.UR;
                else if (ydata < 400) result = GroveJoystickKey.LR;
                else result = GroveJoystickKey.Right;
            }
            else if (xdata < 400) {
                if (ydata > 600) result = GroveJoystickKey.UL;
                else if (ydata < 400) result = GroveJoystickKey.LL;
                else result = GroveJoystickKey.Left;
            }
            else {
                if (ydata > 600) result = GroveJoystickKey.Up;
                else if (ydata < 400) result = GroveJoystickKey.Down;
                else result = GroveJoystickKey.None;
            }

            return result;
        }
    }

    let joystick = new GroveJoystick();

    /**
     * Do something when a key is detected by Grove - Thumb Joystick
     * @param key type of joystick to detect
     * @param xpin
     * @param ypin
     * @param handler code to run
     */
    //% blockId=grove_joystick_create_event block="on Key|%key| at x pin|%xpin| and y pin|%ypin|"
    //% parts="grovejoystick"
    export function onJoystick(key: GroveJoystickKey, xpin: GroveJoystickPins, ypin: GroveJoystickPins, handler: () => void): void {
        control.onEvent(joystickEventID, key, handler);
        pollXPin = xpin;
        pollYPin = ypin;
        // Nur EINE Abfrageschleife, egal wie viele "on Key"-Blöcke es gibt
        if (pollingStarted) return;
        pollingStarted = true;
        control.inBackground(() => {
            while (true) {
                const current = joystick.read(pollXPin, pollYPin);
                if (current != lastJoystick) {
                    lastJoystick = current;
                    control.raiseEvent(joystickEventID, current);
                }
                basic.pause(50);
            }
        })
    }
}
