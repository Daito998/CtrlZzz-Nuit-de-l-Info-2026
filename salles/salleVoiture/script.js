document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('artwork-video');
    const btnPlay = document.getElementById('btn-play');
    const btnMute = document.getElementById('btn-mute');

    const togglePlay = () => {
        if (video.paused) {
            video.play();
            btnPlay.textContent = 'Pause';
        } else {
            video.pause();
            btnPlay.textContent = 'Lecture';
        }
    };

    const toggleMute = () => {
        video.muted = !video.muted;
        btnMute.textContent = video.muted ? 'Activer le son' : 'Couper le son';
    };

    btnPlay.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);
    btnMute.addEventListener('click', toggleMute);
});