import * as THREE from 'three';

export function createLighting(scene) {


    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);


    const sunLight = new THREE.PointLight(0xfffaea, 4.0, 500);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width  = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far  = 500;
    scene.add(sunLight);


    const fillLight = new THREE.DirectionalLight(0xc9e8ff, 0.6); // cool blue fill
    fillLight.position.set(-20, 10, -20);
    scene.add(fillLight);

    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfffde7 });
    const coreSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 32, 32),
        coreMat
    );


    const glowMat1 = new THREE.MeshBasicMaterial({
        color: 0xffcc33,
        transparent: true,
        opacity: 0.35,
        side: THREE.BackSide
    });
    const glowSphere1 = new THREE.Mesh(
        new THREE.SphereGeometry(1.3, 32, 32),
        glowMat1
    );

    const glowMat2 = new THREE.MeshBasicMaterial({
        color: 0xff9900,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide
    });
    const glowSphere2 = new THREE.Mesh(
        new THREE.SphereGeometry(2.0, 32, 32),
        glowMat2
    );


    const sunGroup = new THREE.Group();
    sunGroup.add(coreSphere, glowSphere1, glowSphere2);
    scene.add(sunGroup);

    return { sunLight, sunGroup };
}