// コンパイルのためだけの宣言 (API 17 以降の端末には、同じ名前の本物がある)。classes.dex には入れない。
package android.webkit;
import java.lang.annotation.*;
@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.METHOD})
public @interface JavascriptInterface {}
