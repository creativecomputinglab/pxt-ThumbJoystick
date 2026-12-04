// Nur Pins, die der Calliope mini 3 analog LESEN kann.
// C17 (Grove A1 TX) und P3 sind auf dem Calliope mini V3 nur analog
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
    //% block="in der Mitte"
    None = 0,
    //% block="oben"
    Up = 1,
    //% block="unten"
    Down = 2,
    //% block="links"
    Left = 3,
    //% block="rechts"
    Right = 4,
    //% block="oben links"
    UL = 5,
    //% block="unten links"
    LL = 6,
    //% block="oben rechts"
    UR = 7,
    //% block="unten rechts"
    LR = 8,
    //% block="gedrückt"
    Press = 9
}

/**
 * Grove - Thumb Joystick (analog, X und Y)
 */
//% weight=100 color=#9F79EE icon="" block="Joystick"
namespace grovejoystick {
    const joystickEventID = 3101;
    let lastJoystick = GroveJoystickKey.None;
    let pollingStarted = false;
    let xPin = GroveJoystickPins.P1;
    let yPin = GroveJoystickPins.P2;

    // Ordnet die Auswahl dem passenden AnalogPin des Boards zu
    function toAnalogPin(p: GroveJoystickPins): AnalogPin {
        switch (p) {
            case GroveJoystickPins.C16: return AnalogPin.C16;
            case GroveJoystickPins.P0: return AnalogPin.P0;
            case GroveJoystickPins.P1: return AnalogPin.P1;
            case GroveJoystickPins.P2: return AnalogPin.P2;
            default: return AnalogPin.P1;
        }
    }

    // Liest den Joystick einmal aus und liefert die aktuelle Richtung
    function readKey(): GroveJoystickKey {
        const xdata = pins.analogReadPin(toAnalogPin(xPin));
        const ydata = pins.analogReadPin(toAnalogPin(yPin));

        if (xdata > 1000) return GroveJoystickKey.Press;
        if (xdata > 600) {
            if (ydata > 600) return GroveJoystickKey.UR;
            if (ydata < 400) return GroveJoystickKey.LR;
            return GroveJoystickKey.Right;
        }
        if (xdata < 400) {
            if (ydata > 600) return GroveJoystickKey.UL;
            if (ydata < 400) return GroveJoystickKey.LL;
            return GroveJoystickKey.Left;
        }
        if (ydata > 600) return GroveJoystickKey.Up;
        if (ydata < 400) return GroveJoystickKey.Down;
        return GroveJoystickKey.None;
    }

    // Eine einzige Abfrageschleife für alle "wenn Joystick"-Blöcke
    function startPolling(): void {
        if (pollingStarted) return;
        pollingStarted = true;
        control.inBackground(function () {
            while (true) {
                const current = readKey();
                if (current != lastJoystick) {
                    lastJoystick = current;
                    control.raiseEvent(joystickEventID, current);
                }
                basic.pause(50);
            }
        })
    }

    /**
     * Legt fest, an welchen Pins der Joystick angeschlossen ist, und startet die Abfrage.
     * @param x Pin der X-Achse (gelbes Kabel)
     * @param y Pin der Y-Achse (weißes Kabel)
     */
    //% blockId=grove_joystick_init
    //% block="Joystick starten X %x Y %y"
    //% x.defl=GroveJoystickPins.P1 y.defl=GroveJoystickPins.P2
    //% weight=100
    export function init(x: GroveJoystickPins, y: GroveJoystickPins): void {
        xPin = x;
        yPin = y;
        startPolling();
    }

    /**
     * Wird ausgeführt, wenn der Joystick in die gewählte Richtung bewegt oder gedrückt wird.
     */
    //% blockId=grove_joystick_on_key
    //% block="wenn Joystick %key"
    //% weight=90
    export function onKey(key: GroveJoystickKey, handler: () => void): void {
        control.onEvent(joystickEventID, key, handler);
        startPolling();
    }

    /**
     * Wahr, wenn der Joystick gerade in die gewählte Richtung zeigt oder gedrückt ist.
     */
    //% blockId=grove_joystick_is_key
    //% block="Joystick %key"
    //% weight=80
    export function isKey(key: GroveJoystickKey): boolean {
        return readKey() == key;
    }
}
