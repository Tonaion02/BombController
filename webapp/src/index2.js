function handleOrientationChange() {
  // Check if screen width is greater than height (landscape mode)
  const isLandscape = window.innerWidth > window.innerHeight;
  
  if (isLandscape) {
    document.body.classList.add('is-landscape');
  } else {
    document.body.classList.remove('is-landscape');
  }
}

// Detect window resize and orientation changes
window.addEventListener('resize', handleOrientationChange);
window.addEventListener('orientationchange', handleOrientationChange);

// Initial execution
handleOrientationChange();