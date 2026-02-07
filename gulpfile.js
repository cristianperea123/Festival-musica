import path from 'path'
import fs from 'fs'
import {src, dest, watch, series } from 'gulp'
import * as dartSass from 'sass'
import gulpSass from 'gulp-sass'

const sass = gulpSass(dartSass)

//import terser from 'gulp-terser'
import sharp from 'sharp'

export function js(done){
    src('src/js/app.js')
        .pipe(dest('build/js'))

    done()
}

export function css(done) {
    src ('src/scss/app.scss', {sourcemaps: true})
        .pipe(sass().on('error', sass.logError)) // para controlar el orden en el cual se ejecuta las funciones
        .pipe(dest('build/css', {sourcemaps: true}))
        

    done() //para finalizar una funcion
}

//Este codigo es de node.js y sirve para que las imagenes de la galeria tengan menos peso
export async function crop(done) {
    const inputFolder = 'src/img/gallery/full'
    const outputFolder = 'src/img/gallery/thumb';
    const width = 250;
    const height = 180;
    if (!fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder, { recursive: true })
    }
    const images = fs.readdirSync(inputFolder).filter(file => {
        return /\.(jpg)$/i.test(path.extname(file));
    });
    try {
        images.forEach(file => {
            const inputFile = path.join(inputFolder, file)
            const outputFile = path.join(outputFolder, file)
            sharp(inputFile) 
                .resize(width, height, {
                    position: 'centre'
                })
                .toFile(outputFile)
        });

        done()
    } catch (error) {
        console.log(error)
    }
}

export function dev(){
    watch('src/scss/**/*.scss', css) //con los ** decimos que busque todos los archivos de la carpeta
    watch('src/js/**/*.js', js)
}

export default series(crop, js, css, dev)
