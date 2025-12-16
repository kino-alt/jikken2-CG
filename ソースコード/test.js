window.addEventListener("DOMContentLoaded", init); 

function init() { 
    const width = 500; 
    const height = 500;
   
    // レンダラーを作成 
    const renderer = new THREE.WebGLRenderer({ 
        canvas: document.querySelector("#myCanvas") 
    }); 
    renderer.setSize(width, height); /* ウィンドウサイズの設定 */ 
    renderer.setClearColor(0x000000); /* 背景色の設定 */ 

    // シーンを作成 
    const scene = new THREE.Scene(); 

    // カメラを作成 
    const camera = new THREE.PerspectiveCamera(45, width / height); 
    camera.position.set(0, 0, -70); 
    camera.lookAt(new THREE.Vector3(0,0,0));

    const bodyMat = new THREE.MeshStandardMaterial({ 
        color: 0xaaaaaa
    });
    const highlight = new THREE.MeshStandardMaterial({ 
        color: 0x4444ff
    }); 

	//顔を作成
    const head = new THREE.Mesh(new THREE.BoxGeometry(20,16,16),bodyMat);

    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(1.5,16,12),highlight);
    eye1.position.set(5,3,-8);

    const eye2 = new THREE.Mesh(new THREE.SphereGeometry(1.5,16,12),highlight);
    eye2.position.set(-5,3,-8);

    const mouse = new THREE.Mesh(new THREE.CylinderGeometry(2,2,1,3),highlight);
    mouse.position.set(0,-3,-8);
    mouse.rotation.set(Math.PI/2,Math.PI,0);
	
	const ear1 = new THREE.Mesh(new THREE.ConeGeometry(2,2),bodyMat);
	ear1.position.set(11,3,0);
	ear1.rotation.set(0,0,-Math.PI/2);
	
	const ear2 = new THREE.Mesh(new THREE.ConeGeometry(2,2),bodyMat);
	ear2.position.set(-11,3,0);
	ear2.rotation.set(0,0,Math.PI/2);
	
	//グループ化（顔）
	const face = new THREE.Group();
	face.add(head,eye1,eye2,mouse,ear1,ear2);
	face.translateY(16);
	scene.add(face);
	
	//体を作成
	const body = new THREE.Mesh(new THREE.BoxGeometry(16,17,12),bodyMat);
	body.position.set(0,-17,0);
	
	const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(2,2,13),bodyMat);
    arm1.position.set(9,-16,0);
	
	const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(2,2,13),bodyMat);
    arm2.position.set(-9,-16,0);
	
	const hand1 = new THREE.Mesh(new THREE.SphereGeometry(2),highlight);
    hand1.position.set(9,-23,0);
	
	const hand2 = new THREE.Mesh(new THREE.SphereGeometry(2),highlight);
    hand2.position.set(-9,-23,0);
	
	const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(2,2,14),bodyMat);
    leg1.position.set(4,-27,0);
	
	const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(2,2,14),bodyMat);
    leg2.position.set(-4,-27,0);
	
	//グループ化（体）
	const fullbody = new THREE.Group();
	fullbody.add(body,arm1,arm2,hand1,hand2,leg1, leg2);
	fullbody.translateY(16);
	scene.add(fullbody);
	  // プロペラを追加
    const propeller = new THREE.Mesh(new THREE.BoxGeometry(10, 1, 1), highlight);
    propeller.position.set(0, 16, 8);

    // ロボット全体を作成
    robot = new THREE.Group();
    robot.add(face, fullbody, propeller);
	robot.translateY(10);
	robot.scale.set(0.3,0.3,0.3);
	robot.rotation.y = Math.PI;
	
	scene.add(robot);
	
	let flag_rotation = 0;
	let count_rotation = 0;
	let flag_jump = 0;
	let v = 2;
	let robotY = robot.position.y ;
	
	//キーボードイベント
	document.addEventListener("keydown", onDocumentKeyDown, false);
	function onDocumentKeyDown(event_k) {
		let keyCode = event_k.which;
		   
		if (keyCode == 72) {
			flag_rotation = 1;
			animate_rotation();
		}
		if (keyCode == 74){
			flag_jump = 1;
			animate_jump();
		}
	}
	//回転アニメーション
	function animate_rotation(){
		if (count_rotation >= 2 * Math.PI) {
			count_rotation = 0;
			flag_rotation = 0;
		}
		else if(flag_rotation == 1){
			let requestId = requestAnimationFrame(animate_rotation);
			fcae.rotation.y += 0.1;
			count_rotation += 0.1;
			render();
		}
	}
	//ジャンプアニメーション	
	function animate_jump(){
		if (v <= -2){
			v = 2;
			flag_jump = 0;
			robot.position.y = robotY;
		}
		else if (flag_jump ==1){
			let requestId = requestAnimationFrame(animate_jump);
			v -= 0.15;
			robot.position.y += v;
			render();
		}
	}
	
	//マウスイベント
	document.addEventListener('mousemove', onDocumentMouceMove, false);
	function onDocumentMouceMove(event_m){
		animate_move(event.clientX, event.clientY);
	}
	
	function animate_move(x,y){
		const mouseX = -x + (width / 2); // 原点を中心に持ってくる
		const mouseY = -y + (height / 2); 
		
		robot.position.x = mouseX;
		robot.position.z = mouseY;
		
		render();
	}
	
	
    //光源設定

    // 平行光源 
    const directionalLight = new THREE.DirectionalLight(0xffffff,1); 
    directionalLight.position.set(0, 0, 1); 
    // シーンに追加 
    scene.add(directionalLight);
 
    const ambientLight = new THREE.AmbientLight(0xffffff,0.8);
    scene.add(ambientLight);

    // 初回実行 
    let render = function () { renderer.render(scene, camera); };
    render();
} 