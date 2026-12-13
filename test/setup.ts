// no act(), the cursor runs on real timers and requestAnimationFrame like in a browser
// (act batches the renders and hides timing bugs)
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
