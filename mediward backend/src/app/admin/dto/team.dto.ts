import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';


export class CreateTeamDto {

@ApiProperty({
description: 'The team name',
example: 'Team 1',
})
@IsString()
@IsNotEmpty()
name: string;


}



export class UpdateTeamDto {

@ApiProperty({
description: 'The team name',
example: 'Team 2',
})
@IsString()
@IsNotEmpty()
name: string;



}


export class AssignTeamToWardDto {

@ApiProperty({
description: 'The team ID',
example: '3f7f541f-e17d-4254-8370-c803b671beb7',
})
@IsUUID()
@IsNotEmpty()
teamId: string;

@ApiProperty({
description: 'The ward ID',
example: '3f7f541f-e17d-4254-8370-c803b671beb7',
})
@IsUUID()
@IsNotEmpty()
wardId: string;
}