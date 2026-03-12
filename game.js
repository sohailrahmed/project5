/**
 * Top-down 2D game - Phaser 3
 * Sprite sheet: hero.png (128x128 per frame, 7 cols x 3 rows)
 * Row 0 = DOWN, Row 1 = LEFT, Row 2 = RIGHT
 * Cols: 0=idle, 1-3=walk, 4-6=attack
 */

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'phaser-game',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

const game = new Phaser.Game(config);

let player;
let cursors;
let spaceKey;
let facing = 'down';  // 'down' | 'left' | 'right'
let isAttacking = false;
let moveSpeed = 180;

function preload() {
  this.load.spritesheet('hero', 'assets/hero.png', {
    frameWidth: 128,
    frameHeight: 128
  });
}

function create() {
  // Dark tile background
  const tileSize = 64;
  const bg = this.add.graphics();
  const dark = 0x1a1a2e;
  const darker = 0x16213e;
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      bg.fillStyle((x + y) % 2 === 0 ? dark : darker, 1);
      bg.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
    }
  }
  bg.setScrollFactor(1);

  // Player (spawn center of world for camera follow)
  player = this.physics.add.sprite(400, 300, 'hero', 0);
  player.setCollideWorldBounds(true);
  player.setDepth(1);

  // Animations - walk 8 fps, attack 12 fps
  // DOWN (row 0): idle=0, walk=1-3, attack=4-6
  this.anims.create({
    key: 'idle_down',
    frames: this.anims.generateFrameNumbers('hero', { frames: [0] }),
    frameRate: 8,
    repeat: -1
  });
  this.anims.create({
    key: 'walk_down',
    frames: this.anims.generateFrameNumbers('hero', { frames: [1, 2, 3] }),
    frameRate: 8,
    repeat: -1
  });
  this.anims.create({
    key: 'attack_down',
    frames: this.anims.generateFrameNumbers('hero', { frames: [4, 5, 6] }),
    frameRate: 12,
    repeat: 0
  });

  // LEFT (row 1): idle=7, walk=8-10, attack=11-13
  this.anims.create({
    key: 'walk_left',
    frames: this.anims.generateFrameNumbers('hero', { frames: [8, 9, 10] }),
    frameRate: 8,
    repeat: -1
  });
  this.anims.create({
    key: 'attack_left',
    frames: this.anims.generateFrameNumbers('hero', { frames: [11, 12, 13] }),
    frameRate: 12,
    repeat: 0
  });

  // RIGHT (row 2): idle=14, walk=15-17, attack=18-20
  this.anims.create({
    key: 'walk_right',
    frames: this.anims.generateFrameNumbers('hero', { frames: [15, 16, 17] }),
    frameRate: 8,
    repeat: -1
  });
  this.anims.create({
    key: 'attack_right',
    frames: this.anims.generateFrameNumbers('hero', { frames: [18, 19, 20] }),
    frameRate: 12,
    repeat: 0
  });

  // Listen for attack end to clear isAttacking
  this.anims.get('attack_down').on('animationcomplete', () => { isAttacking = false; });
  this.anims.get('attack_left').on('animationcomplete', () => { isAttacking = false; });
  this.anims.get('attack_right').on('animationcomplete', () => { isAttacking = false; });

  player.anims.play('idle_down', true);

  cursors = this.input.keyboard.createCursorKeys();
  spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

  // Camera follow
  this.cameras.main.setBounds(0, 0, 1600, 1600);
  this.cameras.main.startFollow(player, true, 0.08, 0.08);
  this.physics.world.setBounds(0, 0, 1600, 1600);
}

function update() {
  if (isAttacking) {
    player.setVelocity(0, 0);
    return;
  }

  const moveX = (cursors.left.isDown ? -1 : 0) + (cursors.right.isDown ? 1 : 0);
  const moveY = (cursors.up.isDown ? -1 : 0) + (cursors.down.isDown ? 1 : 0);

  if (Phaser.Input.Keyboard.JustDown(spaceKey)) {
    isAttacking = true;
    if (facing === 'down') player.anims.play('attack_down', true);
    else if (facing === 'left') player.anims.play('attack_left', true);
    else player.anims.play('attack_right', true);
    return;
  }

  if (moveX !== 0 || moveY !== 0) {
    // Normalize diagonal so speed is consistent
    const len = Math.sqrt(moveX * moveX + moveY * moveY);
    const nx = moveX / len;
    const ny = moveY / len;
    player.setVelocity(nx * moveSpeed, ny * moveSpeed);

    // Prefer horizontal for facing when moving diagonally
    if (moveX < 0) facing = 'left';
    else if (moveX > 0) facing = 'right';
    else if (moveY !== 0) facing = 'down';

    if (facing === 'down') player.anims.play('walk_down', true);
    else if (facing === 'left') player.anims.play('walk_left', true);
    else player.anims.play('walk_right', true);
  } else {
    player.setVelocity(0, 0);
    player.anims.play('idle_down', true);
  }
}
