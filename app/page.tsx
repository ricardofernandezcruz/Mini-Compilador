"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Compiler } from "@/lib/compiler"

const EXAMPLES = {
  basic: `CANVAS 400 300
PEN red 2
MOVE 50 50
LINE 150 50
LINE 150 150
LINE 50 150
LINE 50 50`,

  house: `CANVAS 500 400
PEN black 3
MOVE 100 200
LINE 200 100
LINE 300 200
LINE 300 300
LINE 100 300
LINE 100 200
PEN brown 2
MOVE 180 300
LINE 180 250
LINE 220 250
LINE 220 300
PEN blue 1
CIRCLE 150 180 15
CIRCLE 250 180 15
PEN red 1
TEXT 200 350 "Mi Casa"`,

  geometric: `CANVAS 600 400
PEN purple 2
CIRCLE 150 150 50
PEN orange 3
CIRCLE 300 150 40
PEN green 1
CIRCLE 450 150 60
PEN red 2
MOVE 100 250
LINE 200 250
LINE 150 300
LINE 100 250
PEN blue 2
MOVE 250 250
LINE 350 250
LINE 350 300
LINE 250 300
LINE 250 250`,

  text: `CANVAS 500 300
PEN black 1
TEXT 50 50 "Compilador Simple"
TEXT 50 80 "Analizador Lexico: OK"
TEXT 50 110 "Analizador Sintactico: OK"
TEXT 50 140 "Analizador Semantico: OK"
TEXT 50 170 "Tabla de Simbolos: OK"
TEXT 50 200 "Generador de Codigo: OK"
PEN green 2
CIRCLE 400 150 80`,

  error: `CANVAS 300 300
PEN red
MOVE 50
LINE 100 100 100
CIRCLE 150
TEXT 100 "Sin coordenadas"`,
}

export default function CompilerDemo() {
  const [sourceCode, setSourceCode] = useState(EXAMPLES.basic)
  const [compilationResult, setCompilationResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCompile = () => {
    try {
      const compiler = new Compiler()
      const result = compiler.compile(sourceCode)
      setCompilationResult(result)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
      setCompilationResult(null)
    }
  }

  const loadExample = (example: string) => {
    setSourceCode(EXAMPLES[example as keyof typeof EXAMPLES])
    setError(null)
    setCompilationResult(null)
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Compilador de Lenguaje de Dibujo Simple</h1>
        <p className="text-muted-foreground">
          Implementación completa de compilador con análisis léxico, sintáctico, semántico y generación de código
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Código Fuente</CardTitle>
            <CardDescription>Escribe comandos de dibujo usando nuestro lenguaje simple</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={() => loadExample("basic")}>
                Básico
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample("house")}>
                Casa
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample("geometric")}>
                Geométrico
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample("text")}>
                Texto
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadExample("error")}>
                Con Errores
              </Button>
            </div>
            <Textarea
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              className="font-mono text-sm min-h-[300px]"
              placeholder="Ingresa tus comandos de dibujo..."
            />
            <Button onClick={handleCompile} className="w-full">
              Compilar Código
            </Button>
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700 text-sm font-medium">Error de Compilación:</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Output Section */}
        <Card>
          <CardHeader>
            <CardTitle>Salida Generada</CardTitle>
            <CardDescription>Salida SVG del código compilado</CardDescription>
          </CardHeader>
          <CardContent>
            {compilationResult?.svg && (
              <div
                className="border rounded-md p-4 bg-white"
                dangerouslySetInnerHTML={{ __html: compilationResult.svg }}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Compilation Phases */}
      {compilationResult && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Fases de Compilación</CardTitle>
            <CardDescription>Vista detallada de cada fase de compilación</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="tokens" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="tokens">Tokens</TabsTrigger>
                <TabsTrigger value="ast">AST</TabsTrigger>
                <TabsTrigger value="symbols">Símbolos</TabsTrigger>
                <TabsTrigger value="semantic">Semántico</TabsTrigger>
                <TabsTrigger value="code">Gen. Código</TabsTrigger>
              </TabsList>

              <TabsContent value="tokens" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    Tokenización Exitosa
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {compilationResult.tokens.length} tokens encontrados
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-md max-h-96 overflow-auto">
                  <pre className="text-sm">{JSON.stringify(compilationResult.tokens, null, 2)}</pre>
                </div>
              </TabsContent>

              <TabsContent value="ast" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    Análisis Sintáctico Exitoso
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {compilationResult.ast.statements.length} declaraciones
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-md max-h-96 overflow-auto">
                  <pre className="text-sm">{JSON.stringify(compilationResult.ast, null, 2)}</pre>
                </div>
              </TabsContent>

              <TabsContent value="symbols" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    Tabla de Símbolos Generada
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {Object.keys(compilationResult.symbolTable.symbols).length} símbolos
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-md max-h-96 overflow-auto">
                  <pre className="text-sm">{JSON.stringify(compilationResult.symbolTable, null, 2)}</pre>
                </div>
              </TabsContent>

              <TabsContent value="semantic" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    Análisis Semántico Completo
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {compilationResult.semanticInfo.warnings.length} advertencias,{" "}
                    {compilationResult.semanticInfo.errors.length} errores
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-md max-h-96 overflow-auto">
                  <pre className="text-sm">{JSON.stringify(compilationResult.semanticInfo, null, 2)}</pre>
                </div>
              </TabsContent>

              <TabsContent value="code" className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    Código Generado Exitosamente
                  </Badge>
                  <span className="text-sm text-muted-foreground">Salida SVG lista</span>
                </div>
                <div className="bg-gray-50 p-4 rounded-md max-h-96 overflow-auto">
                  <pre className="text-sm">{compilationResult.svg}</pre>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
