import * as THREE from 'three';

const vertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
        vUv       = uv;
        vNormal   = normalize(normalMatrix * normal);
        vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fragmentShader = `
    uniform sampler2D uTexture;
    uniform float     uTime;
    uniform vec3      uSunPos;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
        vec4 texColor = texture2D(uTexture, vUv);

        // Edge glow pulse
        float edgeFactor = 1.0 - abs(vNormal.z);
        float pulse      = 0.5 + 0.5 * sin(uTime * 1.5);
        vec3  glowColor  = vec3(0.4, 0.9, 1.0);
        vec3  baseColor  = mix(texColor.rgb, glowColor, edgeFactor * 0.2 * pulse);

        // Strong directional lighting from sun
        vec3  lightDir = normalize(uSunPos - vPosition);
        float NdotL    = dot(vNormal, lightDir);

        // smoothstep gives dramatic bright/dark contrast
        float diff = smoothstep(-0.5, 1.0, NdotL);
        diff       = max(diff, 0.35); // minimum brightness so texture still visible

        // Specular glass shine
        vec3  viewDir  = normalize(cameraPosition - vPosition);
        vec3  halfDir  = normalize(lightDir + viewDir);
        float spec     = pow(max(dot(vNormal, halfDir), 0.0), 64.0);
        vec3  specColor = vec3(1.0, 1.0, 0.9) * spec * 0.5;

        vec3 finalColor = baseColor * diff + specColor;
        gl_FragColor = vec4(finalColor, texColor.a);
    }
`;

export function createBuilding(buildingTextures) {

    const buildingGroup  = new THREE.Group();
    const floorMeshes    = [];

    const shaderUniforms = {
        uTexture : { value: buildingTextures[0] },
        uTime    : { value: 0.0 },
        uSunPos  : { value: new THREE.Vector3(20, 18, 0) },
    };

    const numFloors     = 9;
    const floorHeight   = 2.2;
    const buildingWidth = 11;
    const buildingDepth = 9;

    for (let i = 0; i < numFloors; i++) {
        const geo = new THREE.BoxGeometry(buildingWidth, floorHeight, buildingDepth);
        const mat = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: shaderUniforms,
        });
        const floorMesh = new THREE.Mesh(geo, mat);
        floorMesh.position.y    = i * floorHeight + floorHeight / 2;
        floorMesh.castShadow    = true;
        floorMesh.receiveShadow = true;
        buildingGroup.add(floorMesh);
        floorMeshes.push(floorMesh);

        // Ledge between floors
        if (i < numFloors - 1) {
            const ledgeGeo = new THREE.BoxGeometry(buildingWidth + 0.4, 0.25, buildingDepth + 0.4);
            const ledgeMat = new THREE.MeshLambertMaterial({ color: 0x777777 });
            const ledge    = new THREE.Mesh(ledgeGeo, ledgeMat);
            ledge.position.y = (i + 1) * floorHeight;
            ledge.castShadow = true;
            buildingGroup.add(ledge);
        }
    }

    // Roof
    const roofGeo = new THREE.BoxGeometry(buildingWidth + 0.6, 0.6, buildingDepth + 0.6);
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const roof    = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = numFloors * floorHeight + 0.3;
    roof.castShadow = true;
    buildingGroup.add(roof);

    // Rooftop AC units
    const acGeo = new THREE.BoxGeometry(1.8, 1.0, 1.8);
    const acMat = new THREE.MeshLambertMaterial({ color: 0x666666 });
    [[-2.5, 0, -1.5], [2.5, 0, 1.5], [0, 0, -2]].forEach(([x, y, z]) => {
        const ac = new THREE.Mesh(acGeo, acMat);
        ac.position.set(x, numFloors * floorHeight + 1.0, z);
        buildingGroup.add(ac);
    });

    // Position is set in main.js
    return { buildingGroup, floorMeshes, shaderUniforms };
}

