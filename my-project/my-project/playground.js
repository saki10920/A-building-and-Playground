import * as THREE from 'three';

// ============================================================
// CREATE ONE BASKETBALL HOOP (pole + arm + backboard + ring)
// ============================================================
function createHoop(x, z, facingDirection) {
    const group  = new THREE.Group();
    const poleMat  = new THREE.MeshLambertMaterial({ color: 0x777777 });
    const boardMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    const hoopMat  = new THREE.MeshLambertMaterial({ color: 0xff5500 });
    const netMat   = new THREE.MeshLambertMaterial({ color: 0xffffff, wireframe: true });

    // Pole
    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 5.5, 16),
        poleMat
    );
    pole.position.y = 2.75;
    pole.castShadow = true;
    group.add(pole);

    // Horizontal arm extending toward court
    const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 1.2),
        poleMat
    );
    arm.position.set(0, 5.2, facingDirection * 0.6);
    group.add(arm);

    // Backboard
    const board = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.4, 0.1),
        boardMat
    );
    board.position.set(0, 5.3, 0);
    group.add(board);

    // Backboard red rectangle outline
    const rectMat = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    const rectTop    = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.12), rectMat);
    const rectBottom = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.12), rectMat);
    const rectLeft   = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6,  0.12), rectMat);
    const rectRight  = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6,  0.12), rectMat);
    rectTop.position.set(0,  4.85, 0);
    rectBottom.position.set(0, 4.55, 0);
    rectLeft.position.set(-0.47,  4.7, 0);
    rectRight.position.set(0.47,  4.7, 0);
    group.add(rectTop, rectBottom, rectLeft, rectRight);

    // Hoop ring
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.5, 0.06, 16, 32),
        hoopMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 4.6, facingDirection * 1.1);
    group.add(ring);

    // Net (cylinder wireframe below ring)
    const net = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.3, 0.7, 16, 1, true),
        netMat
    );
    net.position.set(0, 4.25, facingDirection * 1.1);
    group.add(net);

    group.position.set(x, 0, z);
    return group;
}

// ============================================================
// CREATE BENCH
// ============================================================
function createBench(x, z, rotationY) {
    const group   = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x8B5E3C });
    const legMat  = new THREE.MeshLambertMaterial({ color: 0x555555 });

    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.5), woodMat);
    seat.position.y = 0.7;
    group.add(seat);

    // Backrest
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.5, 0.1), woodMat);
    back.position.set(0, 1.1, -0.2);
    group.add(back);

    // 4 legs
    const legGeo = new THREE.BoxGeometry(0.1, 0.7, 0.1);
    [[-1.1, 0.35, 0.18], [1.1, 0.35, 0.18],
     [-1.1, 0.35, -0.18], [1.1, 0.35, -0.18]].forEach(([lx, ly, lz]) => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(lx, ly, lz);
        group.add(leg);
    });

    group.position.set(x, 0, z);
    group.rotation.y = rotationY;
    return group;
}

// ============================================================
// CREATE FENCE POST
// ============================================================
function createFencePost(x, z) {
    const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8),
        new THREE.MeshLambertMaterial({ color: 0x999999 })
    );
    post.position.set(x, 0.75, z);
    return post;
}

// ============================================================
// MAIN FUNCTION — creates entire playground
// ============================================================
export function createPlayground(courtTexture) {
    const group = new THREE.Group();

    // --- Court floor ---
    const courtGeo = new THREE.PlaneGeometry(20, 12);
    const courtMat = new THREE.MeshLambertMaterial({ map: courtTexture });
    const court    = new THREE.Mesh(courtGeo, courtMat);
    court.rotation.x = -Math.PI / 2;
    court.position.y = 0.01;
    court.receiveShadow = true;
    group.add(court);

    // --- Court lines (white boxes) ---
    const lineMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    // Boundary lines
    const lines = [
        { size: [20, 0.05, 0.12], pos: [0, 0.02, -6]  },   // top
        { size: [20, 0.05, 0.12], pos: [0, 0.02,  6]  },   // bottom
        { size: [0.12, 0.05, 12], pos: [-10, 0.02, 0] },   // left
        { size: [0.12, 0.05, 12], pos: [ 10, 0.02, 0] },   // right
        { size: [0.12, 0.05, 12], pos: [  0, 0.02, 0] },   // center
    ];
    lines.forEach(({ size, pos }) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), lineMat);
        mesh.position.set(...pos);
        group.add(mesh);
    });

    // Center circle
    const circleGeo = new THREE.TorusGeometry(2, 0.06, 8, 48);
    const circle    = new THREE.Mesh(circleGeo, lineMat);
    circle.rotation.x = Math.PI / 2;
    circle.position.y = 0.03;
    group.add(circle);

    // Free throw lines (left and right)
    const ftLineMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    // Left free throw box
    const ftLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 6), ftLineMat);
    ftLeft.position.set(-6, 0.02, 0);
    group.add(ftLeft);
    const ftLeftTop = new THREE.Mesh(new THREE.BoxGeometry(4, 0.05, 0.12), ftLineMat);
    ftLeftTop.position.set(-8, 0.02, -3);
    group.add(ftLeftTop);
    const ftLeftBottom = new THREE.Mesh(new THREE.BoxGeometry(4, 0.05, 0.12), ftLineMat);
    ftLeftBottom.position.set(-8, 0.02, 3);
    group.add(ftLeftBottom);

    // Right free throw box
    const ftRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 6), ftLineMat);
    ftRight.position.set(6, 0.02, 0);
    group.add(ftRight);
    const ftRightTop = new THREE.Mesh(new THREE.BoxGeometry(4, 0.05, 0.12), ftLineMat);
    ftRightTop.position.set(8, 0.02, -3);
    group.add(ftRightTop);
    const ftRightBottom = new THREE.Mesh(new THREE.BoxGeometry(4, 0.05, 0.12), ftLineMat);
    ftRightBottom.position.set(8, 0.02, 3);
    group.add(ftRightBottom);

    // --- Basketball hoops on both ends ---
    const hoopLeft  = createHoop(-10.5, 0, 1);   // faces right (into court)
    const hoopRight = createHoop( 10.5, 0, -1);  // faces left (into court)
    group.add(hoopLeft, hoopRight);

    // --- Benches on sidelines ---
    group.add(createBench(-3, -7.5, 0));
    group.add(createBench( 3, -7.5, 0));
    group.add(createBench(-3,  7.5, Math.PI));
    group.add(createBench( 3,  7.5, Math.PI));

    // --- Fence posts around court perimeter ---
    for (let x = -10; x <= 10; x += 2.5) {
        group.add(createFencePost(x, -6.5));
        group.add(createFencePost(x,  6.5));
    }
    for (let z = -6; z <= 6; z += 2) {
        group.add(createFencePost(-10.5, z));
        group.add(createFencePost( 10.5, z));
    }

    // Position whole playground to the right of building
    group.position.set(12, 0, 0);
    return group;
}