# Orbit, L8 Rive Companion

Orbit is an original Rive CLI animation project for the L8 adaptive learning product.

## What is implemented

- An `Orbit Controller` state machine
- A numeric `mood` input
- Four animation states: idle, focus, celebrate, and recover
- 52 keyed values controlling float, gaze, squash, rotation, jump, spark visibility, and recovery motion
- Original vector artwork drawn from simple Rive shapes

## Verification

Built with Rive CLI 1.15.0 and verified with:

```sh
rive . --verify
rive inspect . --summary
```

The project verifies with zero errors and zero warnings. A Rive account login is required to publish the signed `.riv` file for use in a web runtime.
