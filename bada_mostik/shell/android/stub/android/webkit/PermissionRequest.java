package android.webkit;

/* 宣言だけ (API 21 で加わったクラス。古い android.jar には無いので、コンパイルのために置く。APK には入れない) */
public abstract class PermissionRequest {
    public abstract String[] getResources();
    public abstract void grant(String[] resources);
    public abstract void deny();
}
