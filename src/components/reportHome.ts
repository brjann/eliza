import { BFormFile, BFormGroup } from 'bootstrap-vue';
import { ExposureReport, ExposureReportResult } from '../other/exposureReport';
import { ProblemSolvingReport } from '../other/problemSolvingReport';
import { Report } from '../other/report';

type Data = {
	error: String,
	report?: Report,
	loading: Boolean,
};

const template = /*html*/`
	<div class="container mt-5 report-page">
		<div class="card">
			<div>
				<h1>Eliza Rapportverktyg</h1>
				<b-form-file
					class="mt-4"
					ref="file-input"
					@change="onFileSelect"
					placeholder="Välj fil eller dra och släpp..."
					browse-text="Välj fil"
				></b-form-file>
				<div class="mt-4">
					<span class="c-grey-medium">Notera: Visar enbart statistik för tillgänglig data i filen (användare som ej använt övningar är inte med)</span>
				</div>
				<div
					v-if="error"
					class="invalid-input p-4 mt-4"
				>
					<h3>Fel i fil</h3>
					<span style="white-space: pre-wrap;">{{ error }}</span>
				</div>

				<!-- Spinner -->
				<div class="mt-5" v-if="loading">
					<center><i class="fa fa-spinner fa-spin c-orange-medium" style="font-size: 10rem;"></i></center>
				</div>

				<!-- Results -->
				<div class="mt-5" v-if="hasResults">
					<hr />

					<!-- Exposure results -->
					<div v-if="exposureReport && exposureUserCount">
						<h2 class="mt-5">Exponering</h2>

						<div class="mt-4">
							<button class="btn btn-primary w-100" @click="onDownloadExposure"><i class="fa fa-download mr-3" aria-hidden="true"></i>Ladda ner csv</button>
						</div>

						<table class="results-table mt-5">
							<tr>
								<td>Antal användare</td>
								<td>{{exposureUserCount}}</td>
							</tr>
						</table>

						<div class="mt-4">
							<h3>Totalt</h3>
							<table class="results-table">
								<tr>
									<td>Valda situationer</td>
									<td>{{exposureResultTotal.pickedSituations}}</td>
								</tr>
								<tr>
									<td>Planerade exponeringar</td>
									<td>{{exposureResultTotal.plannedExposures}}</td>
								</tr>
								<tr>
									<td>Utförda exponeringar</td>
									<td>{{exposureResultTotal.performedExposures}}</td>
								</tr>
								<tr>
									<td>Antal gånger utförda exponeringar</td>
									<td>{{exposureResultTotal.performedCount}}</td>
								</tr>
								<tr>
									<td>Utvärderade exponeringar</td>
									<td>{{exposureResultTotal.reviewedExposures}}</td>
								</tr>
							</table>
						</div>

						<div class="mt-4">
							<h3>Snitt per användare</h3>
							<table class="results-table">
								<tr>
									<td>Valda situationer</td>
									<td>{{roundAndPad(exposureResultAvg.pickedSituations)}}</td>
								</tr>
								<tr>
									<td>Planerade exponeringar</td>
									<td>{{roundAndPad(exposureResultAvg.plannedExposures)}}</td>
								</tr>
								<tr>
									<td>Utförda exponeringar</td>
									<td>{{roundAndPad(exposureResultAvg.performedExposures)}}</td>
								</tr>
								<tr>
								<td>Antal gånger utförda exponeringar</td>
									<td>{{roundAndPad(exposureResultAvg.performedCount)}}</td>
								</tr>
								<tr>
									<td>Utvärderade exponeringar</td>
									<td>{{roundAndPad(exposureResultAvg.reviewedExposures)}}</td>
								</tr>
							</table>
						</div>
					</div>

					<!-- ProblemSolving results -->
					<div v-if="problemSolvingReport && problemSolvingReport.userCount()">
						<h2 class="mt-5">Problemlösning</h2>

						<div class="mt-4">
							<button class="btn btn-primary w-100" @click="onDownloadProblemSolving"><i class="fa fa-download mr-3" aria-hidden="true"></i>Ladda ner csv</button>
						</div>

						<table class="results-table mt-5">
							<tr>
								<td>Antal användare</td>
								<td>{{problemSolvingReport.userCount()}}</td>
							</tr>
						</table>

						<div class="mt-4">
							<h3>Totalt</h3>
							<table class="results-table">
								<tr>
									<td>Antal problem</td>
									<td>{{problemSolvingReport.total().problems}}</td>
								</tr>
								<tr>
									<td>Listade lösningar</td>
									<td>{{problemSolvingReport.total().listedSolutions}}</td>
								</tr>
								<tr>
									<td>Valda lösningar</td>
									<td>{{problemSolvingReport.total().pickedSolutions}}</td>
								</tr>
								<tr>
									<td>Planerade lösningar</td>
									<td>{{problemSolvingReport.total().plannedSolutions}}</td>
								</tr>
								<tr>
									<td>Utvärderade lösningar</td>
									<td>{{problemSolvingReport.total().reviewedSolutions}}</td>
								</tr>
							</table>
						</div>

						<div class="mt-4">
							<h3>Snitt per användare</h3>
							<table class="results-table">
								<tr>
									<td>Antal problem</td>
									<td>{{roundAndPad(problemSolvingReport.totalAvgPerUser().problems)}}</td>
								</tr>
								<tr>
									<td>Listade lösningar</td>
									<td>{{roundAndPad(problemSolvingReport.totalAvgPerUser().listedSolutions)}}</td>
								</tr>
								<tr>
									<td>Valda lösningar</td>
									<td>{{roundAndPad(problemSolvingReport.totalAvgPerUser().pickedSolutions)}}</td>
								</tr>
								<tr>
									<td>Planerade lösningar</td>
									<td>{{roundAndPad(problemSolvingReport.totalAvgPerUser().plannedSolutions)}}</td>
								</tr>
								<tr>
									<td>Utvärderade lösningar</td>
									<td>{{roundAndPad(problemSolvingReport.totalAvgPerUser().reviewedSolutions)}}</td>
								</tr>
							</table>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>`;

const data: Data = {
	error: '',
	report: undefined,
	loading: false,
};

async function mounted() {
}

const instance = {
	components: {
		BFormFile,
		BFormGroup,
	},
	template,
	data: () => data,
	mounted,
	methods: {
		async onFileSelect(ev: Event) {
			console.time('Load file');

			const that = this as unknown as Data;
			const target = ev.target as HTMLInputElement;
			const file = target?.files?.[0];

			that.loading = true;
			that.error = '';
			that.report = undefined;

			if (!file) {
				that.error = 'Hittade inte filen'
				that.loading = false;
				return;
			}

			try {
				that.report = await Report.fromJsonFile(file);
			} catch (_err) {
				const err = _err as Error;
				that.error = err.message + '\n' + err.stack;
			} finally {
				that.loading = false;
				console.timeEnd('Load file');
			}
		},
		roundAndPad(value: number, nofDecimals: number = 1): string {
			const scalar = 10 * nofDecimals;
			const rounded = Math.round(value * scalar) / scalar;
			const padded = rounded.toFixed(nofDecimals);

			return padded;
		},
		onDownloadExposure() {
			const that = this as unknown as Data;

			this.onDownload(that.report?.getExposureReport());
		},
		onDownloadProblemSolving() {
			const that = this as unknown as Data;

			this.onDownload(that.report?.getProblemSolvingReport());
		},
		onDownload(specificReport: ExposureReport | ProblemSolvingReport | undefined) {
			// TODO: Use new standard? Only supported in Chrome and Edge atm.
			// https://web.dev/browser-fs-access/
			// In that case, stream to download file when processing input

			const exposureCsv = specificReport?.getUserStatsCsvString();
			if (exposureCsv) {
				const jsonBlob = new Blob([exposureCsv], { type: 'text/csv' });
				const blobLink = window.URL.createObjectURL(jsonBlob);
				const fileName = specificReport instanceof ExposureReport
					? 'eliza_exponering_rapport.csv'
					: 'eliza_problemlösning_rapport.csv';

				const a = document.createElement('a');
				a.style.display = 'none';
				a.href = blobLink;
				a.download = fileName;
				document.body.appendChild(a);

				a.click();

				window.URL.revokeObjectURL(blobLink);
			}
		}
	},
	computed: {
		hasResults(): boolean {
			const that = this as unknown as Data;

			return !!that.report?.getExposureReport() || !!that.report?.getProblemSolvingReport();
		},
		exposureResultTotal(): ExposureReportResult | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport().total()
		},
		exposureResultAvg(): ExposureReportResult | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport().totalAvgPerUser();
		},
		exposureUserCount(): number | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport().userCount();
		},
		exposureReport(): ExposureReport | undefined {
			const that = this as unknown as Data;

			return that.report?.getExposureReport();
		},
		problemSolvingReport(): ProblemSolvingReport | undefined {
			const that = this as unknown as Data;

			return that.report?.getProblemSolvingReport();
		}
	}
};

export default instance;
