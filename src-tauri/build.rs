fn main() {
    // Rebuild embedded Windows resources even when only the icon changed.
    println!("cargo:rerun-if-changed=icons/icon.ico");
    println!("cargo:rerun-if-changed=icons/icon.png");
    tauri_build::try_build(
        tauri_build::Attributes::new().app_manifest(
            tauri_build::AppManifest::new().commands(&["load_dashboard", "save_dashboard"]),
        ),
    )
    .expect("configure the vOS desktop test application");
}
