// The player's car in the town: the model of the car being driven (`car/build.js`), set on the ground and tilted
// with it, its wheels rolling and steering, its headlights throwing light at night. `setCar` swaps the model (a new
// car, a new look from the garage).
import * as THREE from 'three';
import { createCarModel } from './car/build.js';

/**
 * Who builds the model of a kind of vehicle: `MAKERS[entry.kind](entry, look, { env })` for an entry of data/cars.js
 * with a `kind`; a car (no kind) is built by `createCarModel`. A bicycle, a boat or a walker gets its own maker
 * here, with the same handle as a car's model (EXPAND.md, "More kinds of vehicle").
 */
export const MAKERS = {};

export function createPlayerCar(env) {
  const group = new THREE.Group();
  let model = null;
  let air = null; // the body's height and its vertical speed, for jumps over crests
  let night = 0;
  let full = false;
  let len = 3.5;
  let entryKind = null; // a car has none (data/cars.js)
  const motion = { speed: null, accel: 0 }; // how fast its speed changes, smoothed
  // Headlights at night: one spot light ahead of the car (no shadow, cheap).
  const beam = new THREE.SpotLight(0xfff1cf, 0, 60, 0.55, 0.6, 1.2);
  const target = new THREE.Object3D();
  group.add(beam, target);

  const api = {
    group,
    get model() {
      return model;
    },
    /** Puts a car on the road: its catalog entry and its look. */
    setCar(entry, look) {
      if (model) {
        group.remove(model.group);
        model.dispose();
      }
      model = (MAKERS[entry.kind] || createCarModel)(entry, look, { env });
      group.add(model.group);
      len = entry.shape.L;
      entryKind = entry.kind || null;
      motion.speed = null;
      beam.target = target;
      api.setBeam(full);
      model.setNight(night);
      return model;
    },
    setNight(n) {
      night = n;
      api.setBeam(full);
      if (model) model.setNight(n);
    },
    /** Half beam (near, wide, low) or full beam (far and strong). Mine until Robin has driven a night with them. */
    setBeam(on) {
      full = !!on;
      // From above the roof, so the road itself is lit (a lamp at bumper height only grazes it).
      beam.position.set(0, 2.6, -len / 2 + 0.4);
      beam.intensity = night * (full ? 420 : 150);
      beam.distance = full ? 130 : 40;
      beam.angle = full ? 0.5 : 0.78;
      target.position.z = -(len / 2) - (full ? 26 : 8);
      target.position.y = 0;
    },
    setWear(dirt, condition) {
      if (!model) return;
      model.setDirt(dirt);
      model.setCondition(condition);
    },
    /**
     * Moves the car to its place; `heightAt(x, z)` gives the ground so it sits and tilts on hills. Over a crest at
     * speed it leaves the ground and lands with a bounce; returns how hard it landed (m/s), or 0.
     */
    update(car, dt, heightAt = () => 0) {
      if (!model) return 0;
      const sh = model.model.shape;
      const fx = Math.sin(car.heading);
      const fz = -Math.cos(car.heading);
      const rx = Math.cos(car.heading);
      const rz = Math.sin(car.heading);
      const half = sh.wb / 2;
      const side = sh.W / 2 - 0.1;
      const y = heightAt(car.x, car.z);
      const ahead = heightAt(car.x + fx * half, car.z + fz * half);
      const behind = heightAt(car.x - fx * half, car.z - fz * half);
      const right = heightAt(car.x + rx * side, car.z + rz * side);
      const left = heightAt(car.x - rx * side, car.z - rz * side);
      const ground = Math.max(y, (ahead + behind) / 2);
      // The body's own height: it follows the ground up, but the ground falling away faster than gravity lets the car
      // fall is a jump. A long step (a test's leap, a pause) just puts it down.
      let landed = 0;
      // (In the air a long step is taken as a short one: a stutter of the phone must not end a jump.)
      if (air && air.flying && dt > 0.05) dt = 0.05;
      if (!air || dt > 0.08 || dt <= 0 || Math.abs(air.y - ground) > 6) {
        air = { y: ground, vy: 0, flying: false, pitch: 0 };
      } else {
        const g = 9.81 * 1.25;
        const vy = air.vy - g * dt;
        const ny = air.y + vy * dt;
        if (ny <= ground) {
          if (air.flying && -vy > 2.2) {
            landed = -vy;
            air.vy = -vy * 0.18; // a little bounce
            air.y = ground + 0.001;
            air.flying = air.vy > 0.3;
            air.squash = Math.min(0.14, landed * 0.025);
          } else {
            // The ground lifts it only as fast as it drives up a slope, and a slope is what rises all along the
            // half of the car that has passed: a step (a kerb, a dock, a ramp taken from its side) lies in one
            // piece of it, is stepped onto, and gives no speed upward at all (Robin, 2026-12-22: "its like the
            // character just jumps automatically when touching a ramp"). Never judge it by how far the ground
            // rose in one picture: on a screen of 144 a kerb of 9 cm then threw the car 1.6 m up (test/flight.test.js).
            const back = car.speed < 0 ? 1 : -1;
            const mid = heightAt(car.x + (fx * half * back) / 2, car.z + (fz * half * back) / 2);
            const slope = Math.max(0, Math.min(y - mid, mid - (car.speed < 0 ? ahead : behind)) / (half / 2));
            air.vy = Math.min(Math.abs(car.speed) * slope * 1.1, Math.max(0, (ground - air.y) / dt));
            air.y = ground;
            air.flying = false;
          }
        } else {
          air.vy = vy;
          air.y = ny;
          // (Once off the ground it flies until it touches it, so no landing is missed however short a picture is.)
          air.flying = air.flying || ny > ground + 0.05;
        }
      }
      air.squash = Math.max(0, (air.squash || 0) - dt * 0.6);
      group.position.set(car.x, air.y - air.squash, car.z);
      let pitch = Math.atan2(ahead - behind, sh.wb);
      // A jump: the nose points the way the car is moving. Up the ramp that is the ramp's slope; past the lip,
      // where the ground under the front wheels is gone but the car still rises, it stays up; in the air it comes
      // level at the top and tips forward on the way down, a little behind the fall (Robin, 2026-12-22: "it should
      // tilt up in the direction its driving up the ramp and then slowly tilt forward to go down").
      const way = Math.atan2(air.vy, Math.max(4, Math.abs(car.speed))) * (car.speed < 0 ? -1 : 1);
      if (air.flying) {
        const want = Math.max(-0.45, Math.min(0.6, way > 0 ? way : way * 0.75));
        air.pitch += (want - air.pitch) * Math.min(1, dt * 4);
        pitch = air.pitch;
      } else {
        // (Leaving the lip: still rising, so the nose does not drop with the ground ahead.)
        if (air.vy > 1 && Math.abs(car.speed) > 3 && pitch * Math.sign(car.speed) < way * Math.sign(car.speed)) pitch = Math.abs(way) < Math.abs(air.pitch) ? air.pitch : way;
        air.pitch = pitch;
      }
      // Slowing hard dips the nose, pulling away sits the tail down: read off the speed, so the rules know nothing
      // of it.
      if (dt > 0 && dt < 0.08) {
        const a = (car.speed - (motion.speed ?? car.speed)) / dt;
        motion.accel += (Math.max(-14, Math.min(14, a)) - motion.accel) * Math.min(1, dt * 7);
      }
      motion.speed = car.speed;
      if (!air.flying && !entryKind) pitch += Math.max(-0.028, Math.min(0.022, motion.accel * 0.0021));
      const roll = Math.atan2(right - left, side * 2);
      // The body leans a little out of a fast corner and shivers on a hit.
      const lean = (car.drift || 0) * 0.25 + car.steer * Math.min(1, Math.abs(car.speed) / 25) * 0.035;
      group.rotation.set(pitch, -car.heading, roll + lean, 'YXZ');
      model.roll(car.speed, car.steer, dt, { push: Math.max(0, car.push || 0), flying: air.flying });
      // A car shivers on a hit; a model with a `lean` of its own (a bicycle) leans into its turn instead.
      model.group.children[0].rotation.z = model.lean !== undefined ? model.lean : car.crash * 0.06 * Math.sin(performance.now() * 0.05);
      return landed;
    },
    /** How fast the speed changes (m/s², smoothed; under 0 slowing when going forward). */
    get accel() {
      return motion.accel;
    },
    /** The nose's angle now, radians (over 0: up). */
    get pitch() {
      return group.rotation.x;
    },
    /** The body's height now and its speed upward. */
    get height() {
      return air ? air.y : 0;
    },
    get vy() {
      return air ? air.vy : 0;
    },
    /** True while the car is in the air. */
    get flying() {
      return !!(air && air.flying);
    },
  };
  return api;
}
