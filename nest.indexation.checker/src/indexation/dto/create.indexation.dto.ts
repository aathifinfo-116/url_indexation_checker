import { IsNotEmpty, IsUrl } from "class-validator";

export class CreateUrlIndexationDto {

    @IsNotEmpty({message: 'URL is required'})
    // @IsUrl({}, {message: 'Please enter a valid URL'})
    url: string;
}