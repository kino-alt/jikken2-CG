let scene, camera, renderer, robot, propeller, isFlying = false;
let mouseX = 0, mouseY = 0; // マウス位置
let buildings = [], clouds = [];
let rotateInterval, flyInterval, flyDownInterval;
let collectedClouds = 0; // 集めた雲の数
let cloudSize = 15; // 雲の当たり判定サイズ
let cloudCollectedText; // 集めた雲の数を表示するUI

function init() {
    // シーンの初期化
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer();
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // 照明
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6); // 環境光
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);

    // ロボットの作成
    robot = createRobot();
    scene.add(robot);

    // 町の作成
    createTown();

    // 雲の作成
    createClouds();

    // カメラの初期位置
    camera.position.set(0, 30, 50);
    camera.lookAt(robot.position);

    // イベントリスナー
    document.addEventListener('click', toggleFlying);
    document.addEventListener('mousemove', onMouseMove);

    animate();
}

function createRobot() {
    const bodyMat = new THREE.MeshStandardMaterial({ 
        color: 0xaaaaaa
    });
    const highlight = new THREE.MeshStandardMaterial({ 
        color: 0x4444ff
    });

    // 顔を作成
    const head = new THREE.Mesh(new THREE.BoxGeometry(20, 16, 16), bodyMat);
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), highlight);
    eye1.position.set(5, 3, -8);
    const eye2 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), highlight);
    eye2.position.set(-5, 3, -8);
    const mouse = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1, 3), highlight);
    mouse.position.set(0, -3, -8);
    mouse.rotation.set(Math.PI / 2, Math.PI, 0);
    const ear1 = new THREE.Mesh(new THREE.ConeGeometry(2, 2), bodyMat);
    ear1.position.set(11, 3, 0);
    ear1.rotation.set(0, 0, -Math.PI / 2);
    const ear2 = new THREE.Mesh(new THREE.ConeGeometry(2, 2), bodyMat);
    ear2.position.set(-11, 3, 0);
    ear2.rotation.set(0, 0, Math.PI / 2);
    const face = new THREE.Group();
    face.add(head, eye1, eye2, mouse, ear1, ear2);

    // 体を作成
    const body = new THREE.Mesh(new THREE.BoxGeometry(16, 17, 12), bodyMat);
    body.position.set(0, -17, 0);
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 13), bodyMat);
    arm1.position.set(9, -16, 0);
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 13), bodyMat);
    arm2.position.set(-9, -16, 0);   
    const hand1 = new THREE.Mesh(new THREE.SphereGeometry(2), highlight);
    hand1.position.set(9, -23, 0);
    const hand2 = new THREE.Mesh(new THREE.SphereGeometry(2), highlight);
    hand2.position.set(-9, -23, 0);   
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 14), bodyMat);
    leg1.position.set(4, -27, 0);
    const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 14), bodyMat);
    leg2.position.set(-4, -27, 0);
    const fullbody = new THREE.Group();
    fullbody.add(body, arm1, arm2, hand1, hand2, leg1, leg2);

    // プロペラを追加
    const propeller = new THREE.Mesh(new THREE.BoxGeometry(18, 1, 1), highlight);
    propeller.position.set(0, 10, 0); // 顔の上、頭の位置に合わせる

    // ロボット全体を作成
    robot = new THREE.Group();
    robot.add(face, fullbody, propeller);
    robot.translateY(16);  // ロボットを少し上に移動
    robot.scale.set(0.3, 0.3, 0.3);//小さくする
    robot.rotation.y = Math.PI;//カメラに後頭部をむける

    return robot;
}

function createTown() {
    // 地面作成
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x476C39 }); // 地面の色を指定
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    
    // 建物作成
    const colors = [0x808080, 0xB22222, 0x4682B4, 0x8B4513, 0xF0E68C]; // 建物の色
    for (let i = 0; i < 60; i++) { // 60個の建物
        const color = colors[Math.floor(Math.random() * 5)];
        const buildingMaterial = new THREE.MeshStandardMaterial({ color: color });
        const building = new THREE.Mesh(new THREE.BoxGeometry(10, Math.random() * 20 + 20, 10), buildingMaterial); // 高さランダム
        building.position.set((Math.random() - 0.5) * 200, building.geometry.parameters.height / 2, (Math.random() - 0.5) * 200);
        buildings.push(building);
        scene.add(building);
    }
}


function createClouds() {
    for (let i = 0; i < 15; i++) {
        const cloud = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 32), new THREE.MeshStandardMaterial({ color: 0xffffff })); // 通常の雲
        cloud.position.set((Math.random() - 0.5) * 200, Math.random() * 30 + 50, (Math.random() - 0.5) * 200);
        
        // 4つの雲を敵雲として設定
        if (i < 5) {
            cloud.material = new THREE.MeshStandardMaterial({ color: 0xff0000 }); // 敵雲の色を設定
            cloud.isEnemy = true; // 敵雲を示すフラグを追加
        } else {
            cloud.isEnemy = false; // 通常の雲
        }

        clouds.push(cloud);
        scene.add(cloud);
    }
}

function toggleFlying() {//飛んでいるかのフラグ
    if (isFlying) {
        startDescending();
    } else {
        startFlying();
    }
}

function startFlying() {//上昇
    if (isFlying) return; // 上昇中は再度上昇しないように
    isFlying = true;
	
	clearInterval(flyDownInterval);//降下処理を停止

    // プロペラの回転を開始
    rotateInterval = setInterval(() => {robot.children[2].rotation.y += 0.2;}, 16);//16ミリ秒ごとに

    // ロボットを上昇させる
    flyInterval = setInterval(() => {
        if (robot.position.y >= 300) { // 上昇限界
			clearInterval(flyInterval);//上昇処理停止
        } else {
            robot.position.y += 0.3;
        }
    }, 30);//30ミリ秒ごとに
}

function startDescending() {//降下
    if (!isFlying) return; // 降下中は降下を始めない
	 isFlying = false;

    clearInterval(rotateInterval);//プロペラ回転処理停止
	clearInterval(flyInterval);//上昇処理停止
	
    flyDownInterval = setInterval(() => {
        if (robot.position.y <= 16) { // 着地、めり込まないように調整
            robot.position.y = 16; // 地面とロボットの位置調整
            robot.rotation.x = 0; // 元に戻す
			clearInterval(flyDownInterval);//降下処理停止
        } else {
            robot.position.y -= 0.3;
        }
    }, 30);//30ミリ秒ごとに
}

function onMouseMove(event) {//マウスイベント
    mouseX = (event.clientX / window.innerWidth) * 2 - 1; // -1から1の範囲
    mouseY = (event.clientY / window.innerHeight) * 2 - 1; 
}

function checkCollision() {
    clouds = clouds.filter(cloud => {//各要素への当たり判定
        const distance = robot.position.distanceTo(cloud.position);//ロボットとの距離
        if (distance < cloudSize) {
            if (cloud.isEnemy) {// 敵雲に衝突した場合はゲームオーバー
                alert("ゲームオーバー！");
                resetGame();
                return false;
            } else {// 通常の雲に衝突した場合
                scene.remove(cloud); // 雲を消す
                collectedClouds++;
                updateUI();
                if (collectedClouds === 10) {//10個集めるとクリア
                    alert("ゲームクリア！");
                }
                return false; // 雲を配列から削除
            }
        }
        return true;//何もないものはそのまま
    });
}

function resetGame() {
    // ゲームオーバー後のリセット処理
    robot.position.set(0, 16, 0); // ロボットの位置をリセット
    robot.rotation.set(0, Math.PI, 0); // ロボットの回転をリセット
    collectedClouds = 0; // 集めた雲の数をリセット
    clouds.forEach(cloud => scene.remove(cloud)); // 全ての雲を削除
    clouds = []; // 雲の配列をリセット
    createClouds(); // 新しい雲を作成
}

function animate() {
    requestAnimationFrame(animate);

    // マウス操作でロボットを移動
    robot.position.x -= mouseX * 0.5; // マウスX軸で左右移動
    robot.position.z -= mouseY * 0.5; // マウスY軸で前後移動（反転）

    // ロボットの進行方向を向ける
    robot.rotation.y = Math.atan2(mouseX, mouseY);

    // カメラをロボットの後方に追従させる
    camera.position.lerp(new THREE.Vector3(robot.position.x, robot.position.y + 30, robot.position.z - 30), 0.1);
    camera.lookAt(robot.position);

    // 衝突判定の更新
    checkCollision();

    renderer.render(scene, camera);
}

init();
