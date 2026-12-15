import javax.tools.*;
import com.sun.source.util.JavacTask;
class Parse {
 public static void main(String[] args) throws Exception {
  JavaCompiler c=ToolProvider.getSystemJavaCompiler();
  DiagnosticCollector<JavaFileObject> diagnostics=new DiagnosticCollector<>();
  try(StandardJavaFileManager fm=c.getStandardFileManager(diagnostics,null,null)){
   JavacTask task=(JavacTask)c.getTask(null,fm,diagnostics,null,null,fm.getJavaFileObjects(args));
   task.parse();
   for(var d:diagnostics.getDiagnostics()) System.out.println(d);
   if(!diagnostics.getDiagnostics().isEmpty())System.exit(1);
   System.out.println("Java syntax passed");
  }
 }
}
