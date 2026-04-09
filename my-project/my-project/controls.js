import * as THREE from 'three';

export function createControls(camera, floorMeshes, buildingTextures, buildingCenter) {

    let cameraAngle  = 0;
    let cameraHeight = 14;
    const cameraRadius = 26;

    function updateCamera() {
        camera.position.x = buildingCenter.x + Math.sin(cameraAngle) * cameraRadius;
        camera.position.y = cameraHeight;
        camera.position.z = buildingCenter.z + Math.cos(cameraAngle) * cameraRadius;
        camera.lookAt(buildingCenter);
    }
    updateCamera();

    const keys = {};
    window.addEventListener('keydown', (e) => { keys[e.key] = true;  });
    window.addEventListener('keyup',   (e) => { keys[e.key] = false; });

    
    const textureNames      = ['Glass', 'Brick', 'Concrete'];
    let currentTextureIndex = 0;

    const raycaster   = new THREE.Raycaster();
    const mouseVector = new THREE.Vector2();

    window.addEventListener('click', (event) => {
        mouseVector.x =  (event.clientX / window.innerWidth)  * 2 - 1;
        mouseVector.y = -(event.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouseVector, camera);
        const hits = raycaster.intersectObjects(floorMeshes);
        if (hits.length > 0) {
            currentTextureIndex = (currentTextureIndex + 1) % buildingTextures.length;
            floorMeshes.forEach(mesh => {
                mesh.material.uniforms.uTexture.value = buildingTextures[currentTextureIndex];
            });
            console.log('Texture changed to:', textureNames[currentTextureIndex]);
        }
    });

    function update() {
        if (keys['ArrowLeft'])  cameraAngle  -= 0.02;
        if (keys['ArrowRight']) cameraAngle  += 0.02;
        if (keys['ArrowUp'])    cameraHeight += 0.15;
        if (keys['ArrowDown'])  cameraHeight -= 0.15;
        cameraHeight = Math.max(2, Math.min(50, cameraHeight));
        updateCamera();
    }

    return { update };
}